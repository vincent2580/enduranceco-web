import {
  Globe, SlidersHorizontal, Files, ShieldCheck, BadgeCheck, Layers, CalendarClock, Wallet, Percent, ShieldAlert,
  Network, FolderOpen, Users, ListChecks, MessageSquare, ChartColumn, Calculator, KeyRound, HeartPulse, Smartphone,
  Landmark, CodeXml, Plug, LifeBuoy, Database, Workflow, Server, FileText, ScanLine, LayoutDashboard, Menu, X,
  ArrowRight, ArrowLeft, ArrowDown, Mail, Phone, MapPin, Check, Send, Clock, Plus,
} from 'lucide';

const ICONS = {
  globe: Globe, 'sliders-horizontal': SlidersHorizontal, files: Files, 'shield-check': ShieldCheck,
  'badge-check': BadgeCheck, layers: Layers, 'calendar-clock': CalendarClock, wallet: Wallet, percent: Percent,
  'shield-alert': ShieldAlert, network: Network, 'folder-open': FolderOpen, users: Users, 'list-checks': ListChecks,
  'message-square': MessageSquare, 'bar-chart-3': ChartColumn, calculator: Calculator, 'key-round': KeyRound,
  'heart-pulse': HeartPulse, smartphone: Smartphone, landmark: Landmark, 'code-2': CodeXml, plug: Plug,
  'life-buoy': LifeBuoy, database: Database, workflow: Workflow, server: Server, 'file-text': FileText,
  'scan-line': ScanLine, 'layout-dashboard': LayoutDashboard, menu: Menu, x: X, right: ArrowRight, left: ArrowLeft,
  down: ArrowDown, mail: Mail, phone: Phone, pin: MapPin, check: Check, send: Send, clock: Clock, plus: Plus,
};
export const icon = (name, size = 20) => {
  const nodes = ICONS[name] || [];
  const inner = nodes.map(([t, a]) => `<${t} ${Object.entries(a).map(([k, v]) => `${k}="${v}"`).join(' ')}/>`).join('');
  return `<svg class="ic" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`;
};

export let C = null;                       // the content snapshot (window.GS_CONTENT)
export const setContent = (c) => { C = c; };
export const mod = (id) => C.modulos.find((m) => m.id === id);
export const prod = (id) => C.productos.find((p) => p.id === id);

const abs = (p) => String(p).replace(/^(\.\.\/)+shared\//, '/propuestas/globalsys/shared/');
export function img(name, { sizes = '100vw', cls = '', eager = false, alt } = {}) {
  const i = C.imagenes[name];
  return `<img class="${cls}" src="${abs(i.src_1024)}" srcset="${abs(i.src_640)} 640w, ${abs(i.src_1024)} 1024w, ${abs(i.src)} ${i.w}w" sizes="${sizes}" width="${i.w}" height="${i.h}" alt="${alt ?? i.alt}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
}

// "Por confirmar" layer: each claim is marked once per screen (SCHEMA.md).
let used = new Set();
export const resetConfirm = () => { used = new Set(); };
export function cf(ids, inner, tag = 'span', cls = '') {
  const id = [].concat(ids || []).find((x) => !used.has(x));
  const c = id && C.confirm.find((x) => x.id === id);
  const k = cls ? ` class="${cls}"` : '';
  if (!c) return `<${tag}${k}>${inner}</${tag}>`;
  used.add(id);
  const q = (s) => s.replace(/"/g, '&quot;');
  return `<${tag}${k} data-confirm="${q(c.motivo)}" data-confirm-group="${q(c.grupo)}" data-confirm-label="${q(c.etiqueta)}">${inner}</${tag}>`;
}

export const CTA = 'Solicitar una demo';
export const cta = (cls = '') => `<a class="btn btn--main ${cls}" data-cta href="#/contacto">${CTA}</a>`;
export const demoTag = () => `<span class="tag">Demo — datos ficticios</span>`;
export const chip = (label, v) => `<span class="chip" style="--c:var(${v}-700);--b:var(${v}-100)">${label}</span>`;
export const fmt = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
