// flotilla.js · Escoge qué diseños usa el mapa en esta visita. El catálogo tiene mil; armar la malla de todos cansaría a un celular, así que cada visita
// toma un grupo distinto (más o menos 180) y sólo ésos se construyen, cuando hacen falta. Sin dependencias.
// Se puede fijar antes de cargar los módulos: globalThis.CARROS = {semilla: 7, autos: 130, clasicos: .34, motos: 14, pasaje: 14, pesados: 12}.
export const AJUSTES = {autos: 130, clasicos: .34, motos: 14, pasaje: 14, pesados: 12, ...(globalThis.CARROS ?? {})};
/** En Node la semilla es fija, para que pruebas y capturas se repitan; en el navegador cambia en cada visita. */
export const SEMILLA = AJUSTES.semilla ?? (typeof process !== 'undefined' && process.versions?.node ? 1 : Math.floor(Math.random() * 1e9));
export function azarDe(s) { let a = (s * 2654435761 + 12345) >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
/** Toma n de [[id, peso]…] sin repetir. Se favorece a los comunes con la raíz del peso, para que los raros también salgan de vez en cuando. */
export function escoger(lista, n, sal = 0, semilla = SEMILLA) {
  const u = azarDe(semilla + sal * 7919); return lista.filter(p => p[1] > 0).map(([id, w]) => [id, w, -Math.log(u() + 1e-12) / Math.sqrt(w)]).sort((a, b) => a[2] - b[2]).slice(0, n).map(([id, w]) => [id, w]);
}
/** Junta grupos [[lista, parte]…] en una sola mezcla [[id, probabilidad]…] que suma 1. */
export function mezclar(grupos) {
  const con = grupos.filter(([l, p]) => l.length && p > 0), total = con.reduce((s, g) => s + g[1], 0); return con.flatMap(([l, parte]) => { const s = l.reduce((t, p) => t + p[1], 0); return l.map(([id, w]) => [id, w / s * parte / total]); });
}
