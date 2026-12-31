// Cotejo XYZ aplicado a la ESIA Tecamachalco. Puntos: revision-100-zonas/etc/hallazgos-xyz.md
export const giro = -0.19;
export function ajustar(m) { const a = m.entorno.arquitectura; a.piezas = a.piezas.filter(p => p.id !== 'isleta-n1'); } // el estacionamiento norte no tiene camellón
export const grupos = c => {
  const cae = c.ed('cae'), an = c.ed('anexo-norte'), lab = c.ed('laboratorios'), go = c.ed('gobierno');
  c.arboles([[-107.6, 4, 3.4], [-106.6, 11.4, 3.2], [-108.4, 18.6, 3.5], [-105.6, 25.6, 3.3], [-107, 33, 3.4], [-24.4, 98.6, 3], [-13.4, 96.6, 3.2], [-2.4, 94.4, 3.1], [8, 92.4, 3], [-9, 107.4, 2.8], [5.4, 105.4, 3]]);
  return [
    ['cae-domos', 'Domos y pérgola en el Centro de Apoyo a Estudiantes', [...c.domos(c.fila(cae.at(-0.6, 0.3), cae.at(0.6, 0.3), 4), 3.1, 0.7), ...c.rango(12, i => c.bloque(cae.at(-0.92 + i * 0.167, 1, 0, 1.5), 2.8, 0.14, 2.8, 0.16, 'rojo')).flat(), ...c.fila(cae.at(-0.92, 1, 0, 2.7), cae.at(0.92, 1, 0, 2.7), 5).flatMap(p => c.bloque(p, 0.1, 0.16, 0.16, 2.7, 'poste'))]],
    ['anexo-volumen', 'Volumen blanco al centro del edificio de techo terracota', c.bloque(an.at(-0.1, 0), 3.05, 5, 4.4, 1.3, 'blanco')],
    ['canchas-arbustos', 'Hilera de arbustos al sur de las canchas', c.seto([[74, -14.4], [108, -20.8]], 1, 0.9)],
    ['canchas-caseta', 'Caseta blanca chica junto a las canchas', c.caseta([71.4, -47.4], 2.6, 2.4, {techo: 'blanco', h: 2.4})],
    ['laboratorios-lamina', 'Cubierta acanalada y equipos en la esquina suroeste de la nave gris', [...c.rango(13, i => c.bloque(lab.at(-0.92 + i * 0.153, 0), 6.86, 0.2, lab.W * 0.94, 0.1, 'gris')).flat(), ...c.aires([lab.at(-0.7, 0.7), lab.at(-0.42, 0.72)], 6.92, 2, 1.6, 1.2)]],
    ['gobierno-pretil', 'Pretil elevado al poniente de Gobierno con dos equipos redondos', [...[[-0.93, 0, 0.35, go.W * 0.9], [-0.42, 0, 0.35, go.W * 0.9]].flatMap(([a, b, l, w]) => c.bloque(go.at(a, b), 7.85, l, w, 0.8, 'crema')), ...[-0.9, 0.9].flatMap(b => c.bloque(go.at(-0.675, b), 7.85, go.L * 0.255, 0.35, 0.8, 'crema')), ...[-0.35, 0.3].flatMap(b => c.domo(go.at(-0.675, b), 7.85, 1.1, 'equipo'))]],
    ['rampa-suroeste', 'Rampa larga y clara entre Prol. Agua Caliente y el Edificio 1', c.senda([[-134, 60], [-110, 64.4], [-92, 71], [-76, 78.6], [-62, 80.4]], 3.2, 'concretoClaro', 0.17)],
    ['rampa-caseta', 'Caseta blanca a media rampa', c.con(0.33).caseta([-100.4, 63], 9, 2.6, {techo: 'blanco', h: 2.5}), 0.33],
    ['pasillo-lamina', 'Cubierta rosada de lámina al norte del pasillo', [...c.techo([-7.6, -27], 13, 4, 'tejaClara', 3.5), ...c.rango(8, i => c.bloque(c.mas([-7.6, -27], (i - 3.5) * 1.6), 3.74, 0.14, 4, 0.05, 'rojo')).flat()]],
  ];
};
