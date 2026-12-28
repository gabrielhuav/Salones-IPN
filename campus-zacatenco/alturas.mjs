import {readFileSync} from 'node:fs';

// Los identificadores de edificios son locales a cada escuela. Sólo se pueden
// compartir niveles por huella de OSM o por la misma pieza de la planta de UPIEM.
// ESCOM usa coordenadas propias y la ESIT subdivide su huella en cuerpos de
// distinta altura. El cuerpo principal de tres pisos no abarca toda la nave.
const escuelas = ['esime-zacatenco', 'esiqie', 'esfm', 'esia-zacatenco', 'encb-zacatenco', 'upiem'];
const porHuella = new Map();
for (const slug of escuelas) {
  const archivo = new URL(`../campus-${slug}/correspondencia.json`, import.meta.url);
  const {edificios} = JSON.parse(readFileSync(archivo, 'utf8'));
  for (const {osm, pisos, pisosFuente} of edificios) {
    if (osm.length !== 1 || !pisos || !pisosFuente) continue;
    const huella = osm[0];
    if (!huella.startsWith('way/') && !(slug === 'upiem' && huella.startsWith('plano/'))) continue;
    if (!porHuella.has(huella)) porHuella.set(huella, []);
    porHuella.get(huella).push({pisos, pisosFuente, escuela:slug.split('-')[0].toUpperCase()});
  }
}

export function ajustarAlturas(m) {
  for (const e of m.edificios) {
    if (!e.identificado || e.osm.length !== 1) continue;
    const partes = porHuella.get(e.osm[0]);
    if (!partes) continue;
    // El Z incluye secciones de ESIME y ESIQIE. La huella única del conjunto
    // sólo admite una altura si todas sus secciones coinciden en los niveles.
    const {pisos} = partes[0];
    if (partes.some(p => p.pisos !== pisos) || e.pisos === pisos) continue;
    e.pisos = pisos;
    e.pisosFuente = [...new Set(partes.map(p => p.escuela + ' · ' + p.pisosFuente))].join(' ');
  }
}
