// Cotejo XYZ aplicado a la UPIIZ. Puntos: revision-100-zonas/upz/hallazgos-xyz.md
export const giro = 0.015;
export function ajustar(m) { // el estacionamiento formal se ve casi lleno
  const v = m.entorno.vida.autos;
  m.entorno.cajones.flatMap(k => k.plazas).forEach(([x, z, g], i) => { if (i % 13 !== 5 && !v.some(a => Math.hypot(a[0] - x, a[1] - z) < 1.2)) v.push([x, z, g, (i * 7 + 3) % 10]); });
}
export const grupos = c => {
  const g = Math.PI / 2 - 0.18, b = c.con(g), filas = (p, q, n, eje, k = 7) => c.autosEn(c.fila(p, q, n).filter((_, i) => i % k !== k - 2), eje);
  const inclinados = (p, q, n, giro) => { c.fila(p, q, n).forEach(([x, z], i) => c.autos.push([+x.toFixed(2), +z.toFixed(2), giro, (i * 7 + 2) % 10])); return []; };
  return [
    ['cancha-basquet', 'Cancha de concreto con rayas y tableros, junto a la de futbol', b.basquet([-285, -59.5], 28, 15, {piso: 'canchaGris', area: 'concretoClaro', y: 0.18}), g],
    ['poniente-terraceria', 'Estacionamiento de terracería al norponiente', [...c.suelo([[-276, -118], [-264, -131], [-238, -133], [-228, -112], [-227, -90], [-240, -89], [-264, -98]], 'tierra', 0.12), ...filas([-267, -123.5], [-236, -126.5], 11, 'v'), ...filas([-232, -120], [-230.6, -104], 6, 'u'), ...filas([-252, -110], [-241, -110.5], 5, 'v'), ...inclinados([-259, -101], [-233, -92], 10, 1.85)]],
    ['gobierno-autos', 'Autos sobre tierra a los lados de Gobierno', [...filas([-213, -93], [-212.4, -79], 6, 'u', 9), ...inclinados([-155, -142], [-135, -116], 10, 0.35), ...filas([-139, -145.5], [-122, -146], 7, 'v')]],
    ['naves-autos', 'Doble fila de autos sobre tierra al oriente de las naves', [...c.suelo([[173, -90], [199, -90], [198, -48], [184, -8], [173, -8]], 'tierra', 0.12), ...filas([177, -88], [177.4, -48], 14, 'u'), ...filas([192, -80], [192.6, -51], 11, 'u', 6), ...filas([178, -39], [178.4, -10], 11, 'u')]],
    ['oriente-grava', 'Grava al oriente del estacionamiento y matorral en el camellón', [...c.suelo([[277, 62], [297, 70], [300, 95], [286, 101], [277, 84]], 'tierra', 0.12), ...c.arboles(c.fila([204, 66], [256, 111], 14).map((q, i) => [q[0], q[1], 0.8 + (i % 3) * 0.25]))]],
    ['cafeteria-atrio', 'Atrio acristalado, dos carpas blancas y dos velarias beige en el bloque norte', [...c.bloque([99.6, -136], 0.1, 4.6, 11, 4.4, 'vidrio'), ...c.bloque([99.6, -136], 4.5, 5, 11.4, 0.16, 'gris'), ...c.carpas([[86, -138.5], [93.5, -138.5]], 5, 'blanco', 2.7), ...c.velaria([85, -128.5], 6, 5, 'beige', 2.7), ...c.velaria([93, -128.5], 6, 5, 'beige', 2.7)]],
    ['ligeros-panos', 'Junta entre los dos paños de la cubierta blanca de Laboratorios Ligeros', c.bloque([118.4, -55], 5.7, 0.35, 20, 0.35, 'gris')],
    ['andador-nervaduras', 'Tramo del andador norte con las nervaduras descubiertas', [...c.rango(16, i => c.bloque([140 + i * 2.9, -114.6], 2.9, 0.35, 4.4, 0.35, 'concreto')).flat(), ...[-2, 2].flatMap(d => c.bloque([161.7, -114.6 + d], 3.25, 44, 0.3, 0.25, 'concreto')), ...c.rango(8, i => c.bloque([141 + i * 5.9, -112.6], 0.1, 0.3, 0.3, 2.9, 'concreto')).flat(), ...c.rango(8, i => c.bloque([141 + i * 5.9, -116.6], 0.1, 0.3, 0.3, 2.9, 'concreto')).flat()]],
    ['bioingenieria-techo', 'Sobretecho claro al centro de Bioingeniería', c.bloque([147, -2], 8.75, 20, 21, 0.3, 'blanco')],
    ['acceso-portico', 'Caseta terracota y pórtico blanco en el acceso de Blvd. El Bote', [...c.caseta([264.5, 131.5], 3, 3, {techo: 'tejaClara'})]],
    ['laderas-matorral', 'Matorral en las laderas y árboles grandes en el perímetro', [
      ...c.arboleda([[-446, -46], [-340, -112], [-200, -168], [-172, -156], [-236, -140], [-284, -124], [-330, -66], [-380, -26]], 9, 1.1),
      ...c.arboleda([[-110, -176], [60, -192], [150, -168], [74, -152], [0, -136], [-104, -148]], 10, 1),
      ...c.arboleda([[218, -128], [300, -100], [438, -92], [340, 0], [306, 60], [250, 24], [206, -20]], 11, 1.1),
      ...c.arboles([[-300, -121, 2.8], [-268, -129, 3], [-236, -138, 2.6], [-330, -104, 2.6], [-214, -41, 2.4], [320, -40, 3], [300, -12, 2.6], [340, -60, 2.6], [262, -70, 2.4]])]],
  ];
};
