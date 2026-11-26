// Estado de la interfaz (por dispositivo): empresa seleccionada, ruta y
// personalización (tema, paleta, letra, foto, orden del inicio, bloqueo).
const PREF = 'mcc_ui_prefs';

function readPrefs() {
  try {
    return JSON.parse(localStorage.getItem(PREF) || '{}');
  } catch {
    return {};
  }
}

export const HOME_SECTIONS = {
  acciones: 'Lo importante hoy',
  hero: 'Tarjeta de comisión',
  ingresos: 'Tus ingresos del mes',
  alegria: 'Alegría: tu parte del mes',
  uber: 'Uber Moto del mes',
  accesos: 'Accesos rápidos',
  indicadores: 'Indicadores del mes',
  umbral: 'Umbral y ritmo de Nogal',
  agenda: 'Agenda de hoy',
  metas: 'Metas del mes',
  clientes: 'Clientes importantes y seguimiento',
};
export const DEFAULT_HOME = Object.keys(HOME_SECTIONS);
export const PALETTES = {
  salvia: { label: 'Salvia', hint: 'Verde salvia y hueso', swatch: ['#3f6b55', '#f4f3ee'] },
  arena: { label: 'Arena', hint: 'Nogal, arena y crema', swatch: ['#7a5234', '#f7f2ea'] },
  bruma: { label: 'Bruma', hint: 'Azul sereno y niebla', swatch: ['#3d5a8a', '#f3f5f9'] },
  tinta: { label: 'Tinta', hint: 'Hueso, negro y letra Bodoni', swatch: ['#111111', '#f5f5f3'] },
  nogal: { label: 'Esmeralda', hint: 'Blanco, azul marino y verde', swatch: ['#0f172a', '#10b981'] },
  clasico: { label: 'Nogal clásico', hint: 'Verde bosque y oro', swatch: ['#1f4d3e', '#b8893b'] },
  zafiro: { label: 'Zafiro', hint: 'Azul noche y champaña', swatch: ['#1d3a5f', '#c9a96e'] },
  ciruela: { label: 'Ciruela', hint: 'Berenjena y oro rosa', swatch: ['#5b2a4e', '#c8906b'] },
  terracota: { label: 'Terracota', hint: 'Arcilla y miel', swatch: ['#9c3f2a', '#c58b3f'] },
  grafito: { label: 'Grafito', hint: 'Negro y dorado', swatch: ['#26292e', '#b8893b'] },
};

const p0 = readPrefs();
const cleanOrder = (o) => {
  const valid = Array.isArray(o) ? o.filter((k) => HOME_SECTIONS[k]) : [];
  // Secciones nuevas: el cuadrito de Alegría va justo después de la comisión.
  if (valid.length && !valid.includes('alegria')) valid.splice(valid.includes('hero') ? valid.indexOf('hero') + 1 : 0, 0, 'alegria');
  // 3.13: los ingresos del mes van justo después de la tarjeta de comisión.
  if (valid.length && !valid.includes('ingresos')) valid.splice(valid.includes('hero') ? valid.indexOf('hero') + 1 : 0, 0, 'ingresos');
  // 3.8: Uber Moto va justo después de Alegría.
  if (valid.length && !valid.includes('uber')) valid.splice(valid.indexOf('alegria') + 1, 0, 'uber');
  return [...new Set([...valid, ...DEFAULT_HOME])];
};

export const ui = {
  scope: ['puntazo', 'nogal', 'todas'].includes(p0.scope) ? p0.scope : 'todas',
  lastCrmScope: ['puntazo', 'nogal', 'todas'].includes(p0.lastCrmScope) ? p0.lastCrmScope : 'todas',
  privacy: !!p0.privacy,
  theme: ['auto', 'light', 'dark'].includes(p0.theme) ? p0.theme : 'auto',
  // 3.12: Salvia es el diseño principal. Quien venía con Tinta o Esmeralda pasa una vez a Salvia;
  // si después escoge otra colección, se respeta.
  palette: !PALETTES[p0.palette] || (['tinta', 'nogal'].includes(p0.palette) && !p0.v312) ? 'salvia' : p0.palette,
  text: ['normal', 'grande'].includes(p0.text) ? p0.text : 'normal',
  motion: p0.motion !== false,
  haptics: p0.haptics !== false,
  sound: p0.sound === true,
  oled: p0.oled === true,
  photo: typeof p0.photo === 'string' && p0.photo.startsWith('data:image/') ? p0.photo : null,
  homeOrder: cleanOrder(p0.homeOrder),
  homeHidden: Array.isArray(p0.homeHidden) ? p0.homeHidden.filter((k) => HOME_SECTIONS[k]) : [],
  lock: p0.lock && typeof p0.lock.hash === 'string' ? p0.lock : null, // { salt, hash, minutes, credId? }
};

export function setScope(scope) {
  ui.lastCrmScope = scope;
  ui.scope = scope;
  savePrefs();
}

export function savePrefs() {
  try {
    const { scope, lastCrmScope, privacy, theme, palette, text, motion, haptics, sound, oled, photo, homeOrder, homeHidden, lock } = ui;
    localStorage.setItem(PREF, JSON.stringify({ v37: true, v312: true, scope, lastCrmScope, privacy, theme, palette, text, motion, haptics, sound, oled, photo, homeOrder, homeHidden, lock }));
    return true;
  } catch {
    return false; // preferencia opcional (p. ej. almacenamiento lleno)
  }
}

export function navigate(hash) {
  if (location.hash === hash) window.dispatchEvent(new HashChangeEvent('hashchange'));
  else location.hash = hash;
}

export function route() {
  const h = location.hash.replace(/^#\/?/, '') || 'hoy';
  const [name, id] = h.split('/');
  const [path, query] = (id || '').split('?');
  return { name: name.split('?')[0], id: path || null, params: new URLSearchParams(query || h.split('?')[1] || '') };
}
