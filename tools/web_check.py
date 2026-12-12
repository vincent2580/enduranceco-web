#!/usr/bin/env python3
"""Light check for enduranceco.es (stdlib only, runs in a second or two).

Fails (exit 1) on:
  1. internal links / src / url() that point to files that do not exist in the repo
  2. requests to external hosts: <script src>, <link href> (stylesheet, icon, preload...), <img|iframe|source|video|audio|embed src>,
     CSS @import and url(...), <image href> inside SVG files. Plain <a href> links to other sites are fine.
  3. local machine paths (/Users/..., /Volumes/...) in site files
  4. obvious secrets (AWS access keys, GitHub tokens, sk- API keys, private keys)
  5. an HTML page without <html lang="es"> (staticrypt password pages are exempt: their template has no lang)

Usage: python3 tools/web_check.py [repo_root]     (default: the folder above tools/)
"""
import os
import re
import sys
from html.parser import HTMLParser
from urllib.parse import unquote, urlsplit

OWN_HOSTS = {"enduranceco.es", "www.enduranceco.es"}  # absolute links to these are checked as internal files
SKIP_DIRS = {".git", "node_modules", "__pycache__"}
TEXT_EXT = {".html", ".htm", ".css", ".js", ".mjs", ".json", ".svg", ".txt", ".xml", ".webmanifest", ".md", ".yml", ".yaml", ".py"}
# Files that legitimately mention the forbidden path prefixes (rules, this checker, CI)
PATH_RULE_EXEMPT_PREFIXES = ("CLAUDE.md", ".claude/", ".github/", "tools/")
REQUEST_TAGS_SRC = {"script", "img", "iframe", "source", "video", "audio", "embed", "track", "input"}
REQUEST_LINK_RELS = {"stylesheet", "icon", "shortcut", "apple-touch-icon", "preload", "modulepreload", "prefetch",
                     "preconnect", "dns-prefetch", "manifest", "mask-icon"}
SECRET_PATTERNS = [
    ("AWS access key", re.compile(r"\b(?:AKIA|ASIA)[0-9A-Z]{16}\b")),
    ("GitHub token", re.compile(r"\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{30,}\b")),
    ("GitHub fine-grained token", re.compile(r"\bgithub_pat_[A-Za-z0-9_]{40,}\b")),
    ("API key (sk-...)", re.compile(r"\bsk-(?:ant-|proj-|live-)?[A-Za-z0-9_\-]{20,}")),
    ("private key", re.compile(r"-----BEGIN [A-Z ]*PRIVATE KEY-----")),
]
LOCAL_PATH = re.compile(r"/(?:Users|Volumes)/[A-Za-z0-9._-]+")
CSS_URL = re.compile(r"url\(\s*(['\"]?)(.*?)\1\s*\)", re.I | re.S)
CSS_IMPORT = re.compile(r"@import\s+(?:url\(\s*)?['\"]?([^'\")\s;]+)", re.I)
SVG_IMAGE_EXT = re.compile(r"<image\b[^>]*\bhref\s*=\s*['\"](https?:)?//", re.I)

errors = []


def err(path, msg):
    errors.append(f"{path}: {msg}")


def classify(url):
    """Return ('skip'|'external'|'internal', value)."""
    u = (url or "").strip()
    if not u or u.startswith("#"):
        return "skip", u
    low = u.lower()
    if low.startswith(("mailto:", "tel:", "javascript:", "data:", "blob:", "about:", "sms:", "whatsapp:")):
        return "skip", u
    if "{" in u or "${" in u:  # template placeholders
        return "skip", u
    if low.startswith(("http://", "https://", "//")):
        parts = urlsplit(u if not u.startswith("//") else "https:" + u)
        if (parts.hostname or "").lower() in OWN_HOSTS:
            return "internal", parts.path or "/"
        return "external", u
    if re.match(r"^[a-z][a-z0-9+.-]*:", low):  # other schemes
        return "skip", u
    return "internal", u


def resolve(root, from_file, ref):
    """True if an internal reference points to an existing file."""
    path = unquote(ref.split("#", 1)[0].split("?", 1)[0])
    if not path:
        return True  # "?v=1" or "#x" on the same page
    base = root if path.startswith("/") else os.path.dirname(from_file)
    target = os.path.normpath(os.path.join(base, path.lstrip("/")))
    if not (target == root or target.startswith(root + os.sep)):
        return False
    if path.endswith("/") or os.path.isdir(target):
        return os.path.isfile(os.path.join(target, "index.html"))
    return os.path.isfile(target)


def check_ref(root, rel, abspath, url, where, request):
    kind, val = classify(url)
    if kind == "skip":
        return
    if kind == "external":
        if request:
            err(rel, f"external request in {where}: {url} (the site loads nothing from other hosts)")
        return
    if not resolve(root, abspath, val):
        err(rel, f"missing file for {where}: {url}")


def check_css_text(root, rel, abspath, text, where):
    for m in CSS_URL.finditer(text):
        check_ref(root, rel, abspath, m.group(2), f"{where} url()", request=True)
    for m in CSS_IMPORT.finditer(text):
        check_ref(root, rel, abspath, m.group(1), f"{where} @import", request=True)


class Page(HTMLParser):
    def __init__(self, root, rel, abspath):
        super().__init__(convert_charrefs=True)
        self.root, self.rel, self.abspath = root, rel, abspath
        self.html_lang = None
        self.staticrypt = False
        self.in_style = False
        self.style_buf = []

    def handle_starttag(self, tag, attrs):
        a = {k.lower(): (v or "") for k, v in attrs}
        if tag == "html":
            self.html_lang = a.get("lang")
            self.staticrypt = "staticrypt-html" in a.get("class", "")
        if tag == "style":
            self.in_style, self.style_buf = True, []
        if "style" in a:
            check_css_text(self.root, self.rel, self.abspath, a["style"], f"<{tag} style>")
        if tag == "link":
            rels = set(a.get("rel", "").lower().split())
            if "href" in a:
                check_ref(self.root, self.rel, self.abspath, a["href"], f"<link rel={'/'.join(sorted(rels))}>",
                          request=bool(rels & REQUEST_LINK_RELS))
        elif tag in ("a", "area"):
            if "href" in a:
                check_ref(self.root, self.rel, self.abspath, a["href"], f"<{tag} href>", request=False)
        if tag in REQUEST_TAGS_SRC and "src" in a:
            check_ref(self.root, self.rel, self.abspath, a["src"], f"<{tag} src>", request=True)
        if tag == "video" and "poster" in a:
            check_ref(self.root, self.rel, self.abspath, a["poster"], "<video poster>", request=True)
        for key in ("srcset", "imagesrcset"):
            if key in a:
                for part in a[key].split(","):
                    bits = part.strip().split()
                    if bits:
                        check_ref(self.root, self.rel, self.abspath, bits[0], f"<{tag} {key}>", request=True)
        if tag == "object" and "data" in a:
            check_ref(self.root, self.rel, self.abspath, a["data"], "<object data>", request=True)
        if tag == "meta" and a.get("property", "").lower() in ("og:image", "og:url"):
            kind, _ = classify(a.get("content", ""))
            if kind == "internal":
                check_ref(self.root, self.rel, self.abspath, a["content"], f"<meta {a['property']}>", request=False)

    handle_startendtag = handle_starttag

    def handle_endtag(self, tag):
        if tag == "style" and self.in_style:
            self.in_style = False
            check_css_text(self.root, self.rel, self.abspath, "".join(self.style_buf), "<style>")

    def handle_data(self, data):
        if self.in_style:
            self.style_buf.append(data)


def main():
    root = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), ".."))
    n_files = n_pages = 0
    for dirpath, dirnames, filenames in os.walk(root):
        dirnames[:] = sorted(d for d in dirnames if d not in SKIP_DIRS)
        for name in sorted(filenames):
            abspath = os.path.join(dirpath, name)
            rel = os.path.relpath(abspath, root).replace(os.sep, "/")
            ext = os.path.splitext(name)[1].lower()
            if ext not in TEXT_EXT and name not in ("CNAME",):
                continue
            n_files += 1
            try:
                with open(abspath, encoding="utf-8") as fh:
                    text = fh.read()
            except UnicodeDecodeError:
                err(rel, "not valid UTF-8")
                continue
            for label, rx in SECRET_PATTERNS:
                m = rx.search(text)
                if m:
                    err(rel, f"looks like a secret ({label}): {m.group(0)[:12]}…")
            if not rel.startswith(PATH_RULE_EXEMPT_PREFIXES):
                m = LOCAL_PATH.search(text)
                if m:
                    err(rel, f"local machine path {m.group(0)} (never put /Users or /Volumes paths in the site)")
            if ext in (".html", ".htm"):
                n_pages += 1
                p = Page(root, rel, abspath)
                p.feed(text)
                p.close()
                if not p.staticrypt and (p.html_lang or "").lower() != "es":
                    err(rel, f'<html lang="es"> missing (found lang={p.html_lang!r})')
            elif ext == ".css":
                check_css_text(root, rel, abspath, re.sub(r"/\*.*?\*/", "", text, flags=re.S), "CSS")
            elif ext == ".svg" and SVG_IMAGE_EXT.search(text):
                err(rel, "SVG loads an external <image href>")
    if errors:
        print(f"web_check: {len(errors)} problem(s) in {n_files} files ({n_pages} pages):")
        for e in errors:
            print("  - " + e)
        return 1
    print(f"web_check: OK ({n_files} text files, {n_pages} pages)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
