// Cotejo XYZ aplicado a la UPIICSA. Puntos: revision-100-zonas/upc/hallazgos-xyz.md
import {quitarAutos} from '../generador-planteles/cotejo.mjs';
export const giro = 0.143;
export function ajustar(m) {
  const k = m.entorno.detallePropio.grupos.find(g => g.nombre === 'canchas'); k.piezas = k.piezas.filter(p => p.nombre !== 'Cesped_raya_canchas'); // Ola Verde no tiene yardas pintadas
  for (const p of k.piezas) if (/^Cesped_[ab]_/.test(p.nombre)) p.color = '#8d9168';
  quitarAutos(m, [[270, 33], [288, 33], [286, 60], [268, 60]]);
}
export const grupos = c => {
  const gr = c.ed('graduados'), so = c.ed('sociales'), ing = c.ed('ingenieria'), go = c.ed('gobierno'), pe = c.ed('pesados'), es = c.ed('osm-way-461171583');
  const manchas = [[205, -62, 12, 6], [236, -50, 14, 6], [196, -45, 6, 4]];
  c.arboles([[-30.6, -62.5, 3.2], [-27.4, -55.4, 3], [-34.6, -55, 3.1], [97.8, -44, 3.2], [99.6, -37.4, 3], [97.4, -30.6, 3.3], [96.6, -23.6, 3.1], [95.4, -16.4, 3.2], [93.8, -10.6, 2.9]]);
  c.arboleda([[-120, -72], [-62, -76], [-61, -28], [-12, -25], [-16, 3], [-60, -18], [-108, -46]], 7.5, 3.1); c.arboleda([[36, 22], [92, 24], [88, 58], [70, 58], [34, 44]], 7.5, 3.1); c.arboleda([[-304, -150], [-282, -158], [-284, -120], [-304, -120]], 7, 3); c.arboleda([[196, -120], [216, -122], [214, -116], [196, -114]], 6, 2.8);
  return [
    ['graduados-ductos', 'Red de ductos blancos en la esquina noroeste de Graduados', c.ductos([[gr.at(-0.9, -0.82), gr.at(-0.62, -0.82), gr.at(-0.62, -0.5)], [gr.at(-0.9, -0.62), gr.at(-0.62, -0.62)], [gr.at(-0.76, -0.82), gr.at(-0.76, -0.5)]], 10.3, 0.8, 0.7)],
    ['ligeros-cubos', 'Dos cubos blancos grandes en la mitad oriente de Laboratorios Ligeros', [[-103, -157.8], [-89.6, -156.4]].flatMap(p => [...c.bloque(p, 7.45, 4.4, 5.6, 1.9, 'blanco'), ...c.bloque(p, 9.35, 3.8, 5, 0.12, 'domo')])],
    ['sociales-torres', 'Tinacos y equipos sobre las dos torres del norte', [-0.4, 0.55].flatMap(a => [...c.tinacos(c.fila(so.at(a, -0.93, -2.4), so.at(a, -0.93, 0.6), 2), 14.65, 'tinacoNegro'), ...c.aire(so.at(a, -0.93, 2.8), 14.65, 1.8, 1.4, 1)])],
    ['ingenieria-torre', 'Ocho tinacos negros en dos filas sobre la torre oriente', c.rango(8, i => c.mas([178.6, 32.4], ((i % 4) - 1.5) * 1.7, (i < 4 ? -0.9 : 0.9))).flatMap(p => c.tinaco(p, 14.45, 'tinacoNegro', 0.58))],
    ['gobierno-ductos', 'Ductos blancos en la azotea de Gobierno', c.ductos([[go.at(-0.5, -0.72), go.at(0.1, -0.72), go.at(0.1, -0.55)], [go.at(-0.2, -0.72), go.at(-0.2, -0.88)]], 7.78, 0.8, 0.7)],
    ['espejos-paneles', 'Dos columnas de paneles solares al norte de Ola Verde', [-0.42, 0.42].flatMap(a => c.paneles(es.at(a, -0.6), 4, 4.6, 5, 2.4, 1.6))],
    ['ola-tierra', 'Manchas de tierra en el pasto de Ola Verde', manchas.flatMap(([x, z, r, q], j) => c.suelo(c.rango(12, i => { const t = i * Math.PI / 6, k = 0.75 + 0.25 * Math.abs(Math.sin(i * 1.9 + j)); return [x + Math.cos(t) * r * k, z + Math.sin(t) * q * k]; }), 'tierra', 0.3))],
    ['ola-porteria', 'Portería del lado poniente de Ola Verde', [...[-3.4, 3.4].flatMap(b => c.bloque(c.mas([173.4, -62.6], 0, b), 0.1, 0.12, 0.12, 2.3, 'blanco')), ...c.bloque([173.4, -62.6], 2.4, 0.12, 6.92, 0.12, 'blanco')]],
    ['gimnasio-anexo', 'Anexo curvo gris al oriente de la nave beige', c.boveda([275.4, -92], 6.4, 15, 'gris', 3, 1.2)],
    ['graduados-azules', 'Cajones azules en la fila sur del estacionamiento de Graduados', c.cajones([-237, -167.4], 3, {azules: 3, ocupa: 0})],
    ['ingenieria-circulos', 'Tres círculos verdes con cruz blanca, además del que ya estaba', [[105, 80], [125, 87.6], [145.7, 90.6]].flatMap(p => c.reunion(p, 2.9, 0.2))],
    ['pesados-camiones', 'Cinco camiones estacionados junto a Laboratorios Pesados', c.rango(5, i => c.autobus([277.6 - i * 0.7, 37.6 + i * 4.3], 'u', i % 2 ? 'blanco' : 'rojo')).flat()],
    ['pesados-cobertizo', 'Cobertizo gris azulado pegado al oriente de Laboratorios Pesados', c.techo(pe.at(1, -0.45, 2.2), 3.6, 16, 'azulClaro', 2.8)],
  ];
};
