// Historique annuler / rétablir, partagé entre le web et le mobile.
// Les frappes successives dans un même champ sont regroupées en une seule étape.

const MAX = 60;
const MERGE_MS = 1200;

export const initHistory = (present) => ({ past: [], present, future: [], key: null, t: 0 });

/** Applique fn à l'état courant ; key regroupe les modifications rapprochées d'un même champ. */
export function apply(h, fn, key = null, now = Date.now()) {
  const next = fn(h.present);
  if (next === h.present || JSON.stringify(next) === JSON.stringify(h.present)) return h;
  const merge = key !== null && key === h.key && now - h.t < MERGE_MS;
  return { past: merge ? h.past : [...h.past, h.present].slice(-MAX), present: next, future: [], key, t: now };
}

export const undo = (h) =>
  h.past.length ? { past: h.past.slice(0, -1), present: h.past[h.past.length - 1], future: [h.present, ...h.future], key: null, t: 0 } : h;

export const redo = (h) =>
  h.future.length ? { past: [...h.past, h.present], present: h.future[0], future: h.future.slice(1), key: null, t: 0 } : h;
