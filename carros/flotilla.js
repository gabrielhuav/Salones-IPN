// flotilla.js · Escoge qué diseños usa el mapa en esta visita. El catálogo tiene más de mil; armar la malla de todos cansaría a un celular, así que cada visita
// toma un grupo distinto (más o menos 180) y sólo ésos se construyen, cuando hacen falta. Sin dependencias.
// Se puede fijar antes de cargar los módulos: globalThis.CARROS = {semilla: 7, autos: 130, motos: 14, pasaje: 14, pesados: 12}.
export const AJUSTES = {autos: 130, motos: 14, pasaje: 14, pesados: 12, ...(globalThis.CARROS ?? {})};
/** En Node la semilla es fija, para que pruebas y capturas se repitan; en el navegador cambia en cada visita. */
export const SEMILLA = AJUSTES.semilla ?? (typeof process !== 'undefined' && process.versions?.node ? 1 : Math.floor(Math.random() * 1e9));
export function azarDe(s) { let a = (s * 2654435761 + 12345) >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
/** Toma n de [[id, peso]…] sin repetir. Se favorece a los comunes con la raíz del peso, para que los raros también salgan de vez en cuando. */
export function escoger(lista, n, sal = 0, semilla = SEMILLA) {
  const u = azarDe(semilla + sal * 7919); return lista.filter(p => p[1] > 0).map(([id, w]) => [id, w, -Math.log(u() + 1e-12) / Math.sqrt(w)]).sort((a, b) => a[2] - b[2]).slice(0, n).map(([id, w]) => [id, w]);
}
/** Muestra para el tráfico: toma n con escoger() y le da a cada uno su peso entre la probabilidad de haber salido. Así, en el promedio de muchas visitas, cada diseño aparece justo lo que dice su peso. */
export function muestra(lista, n, sal = 0, semilla = SEMILLA) {
  const l = lista.filter(p => p[1] > 0); if (l.length <= n) return l; const cuantos = t => l.reduce((s, p) => s + 1 - Math.exp(-t * Math.sqrt(p[1])), 0);
  let a = 0, b = 1; while (cuantos(b) < n) b *= 2; for (let i = 0; i < 40; i++) { const t = (a + b) / 2; if (cuantos(t) < n) a = t; else b = t; }
  return escoger(l, n, sal, semilla).map(([id, w]) => [id, w / (1 - Math.exp(-b * Math.sqrt(w)))]);
}
/** Junta grupos [[lista, parte]…] en una sola mezcla [[id, probabilidad]…] que suma 1. */
export function mezclar(grupos) {
  const con = grupos.filter(([l, p]) => l.length && p > 0), total = con.reduce((s, g) => s + g[1], 0); return con.flatMap(([l, parte]) => { const s = l.reduce((t, p) => t + p[1], 0); return l.map(([id, w]) => [id, w / s * parte / total]); });
}
