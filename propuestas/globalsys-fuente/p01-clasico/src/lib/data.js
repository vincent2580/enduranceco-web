// The shared content snapshot is the only content source. Read at build time; nothing is fetched in the browser.
import fs from 'node:fs';
import path from 'node:path';

const FILE = path.resolve(process.cwd(), '../../globalsys/shared/data/content.json');
const raw = fs.readFileSync(FILE, 'utf8');
export const D = JSON.parse(raw);

const byId = (list) => Object.fromEntries(list.map((x) => [x.id, x]));
export const modulo = byId(D.modulos);
export const producto = byId(D.productos);
export const servicio = byId(D.servicios);
export const perfil = byId(D.perfiles);
export const faq = byId(D.faqs);
const confirmById = byId(D.confirm);

export const productos = D.productos.filter((p) => !p.secundario);
export const productoIcono = { runner: 'briefcase', insurisk: 'landmark', miweb: 'folder-open' };

export const CTA = 'Solicitar una demo';
export const DEMO_LABEL = 'Demo — datos ficticios';

export const u = (p = '') => `/propuestas/globalsys/p01-clasico/${p}`;

/** Attributes for the shared "Por confirmar" layer. Accepts one id or a list. */
export function pc(ids) {
  const list = [ids].flat().filter(Boolean).map((i) => confirmById[i]);
  if (!list.length) return {};
  return {
    'data-confirm': list.map((c) => c.motivo).join(' · '),
    'data-confirm-group': list[0].grupo,
    'data-confirm-label': list.map((c) => c.etiqueta).join(' · '),
  };
}
