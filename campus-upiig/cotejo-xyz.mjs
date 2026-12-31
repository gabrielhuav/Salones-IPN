// Cotejo XYZ aplicado a la UPIIG. Puntos: revision-100-zonas/upg/hallazgos-xyz.md
import {despejar, quitarGrupos} from '../generador-planteles/cotejo.mjs';
export const giro = 0.125;
export function ajustar(m) {
  quitarGrupos(m, /^velaria$/); // la velaria del jardín poniente es rectangular
  despejar(m, [[-116, 52], [-82, 56], [-82, 66], [-116, 62]]); despejar(m, [[-214, -194], [-192, -191], [-194, -172], [-216, -175]]); despejar(m, [[-40, -24], [-32, -24], [-34, 28], [-42, 28]]);
}
export const grupos = c => {
  const e = id => c.ed(`osm-overture-${id}`), a1 = e('48a757e5-8546-4eee-ba01-125bc8acd744'), a2 = e('9320f08c-9f8f-4e3f-9d07-f34339515341'), a3 = e('045974f1-2ec2-48e1-87ac-a33033b28c77'), a4 = e('072e232e-7f0c-4222-b94b-a3172bb04d4b');
  const pos = e('008ea6ba-07ca-40ca-8b59-3be54c75e3e2'), hum = e('4e460cd4-d991-404a-a9e5-ab9d499224de'), cri = e('bbdcc4e4-a18b-4988-8d24-30373cfbc108'), seif = e('c76fae8a-af89-4de1-8ec6-ebfb98451e3a'), gris = e('f5f516af-8e64-467d-a083-af562354e03d'), teja = e('0ea2ac1d-57fb-4c8f-a922-c8fc14f79f5d');
  const pol = c.ed('polifuncional'), gob = c.ed('osm-derivado-frente-a'), gim = c.ed('osm-overture-a9a52004-28a1-40b8-842b-189a8beb693c'), caf = [-199.6, -112];
  const largo = (b, y, n) => c.aires(c.fila(b.at(-0.8, 0.1), b.at(0.8, 0.1), n), y, 1.8, 1.2, 0.9), alto = (b, y, n) => c.aires(c.fila(b.at(0.1, -0.85), b.at(0.1, 0.85), n), y, 1.2, 1.8, 0.9);
  const p = c.con(0.105), C = [-229, 159], ovalo = (a, b, r) => { const k = []; for (const [sx, sy, g] of [[1, -1, -90], [1, 1, 0], [-1, 1, 90], [-1, -1, 180]]) for (let i = 0; i <= 6; i++) { const t = (g + i * 15) * Math.PI / 180; k.push(p.mas(C, sx * (a / 2 - r) + Math.cos(t) * r, sy * (b / 2 - r) + Math.sin(t) * r)); } return [...k, k[0]]; };
  const cancha = (q, x, a, b, y) => [...q.borde(x, a, b, 'raya', 0.16, y), ...q.piso(x, a, 0.16, 'raya', y), ...[-1, 1].flatMap(s => q.borde(q.mas(x, 0, s * (b / 2 - 5)), a * 0.5, 10, 'raya', 0.14, y))];
  const fosa = x => [...c.piso(x, 10, 13, 'concretoClaro', 0.16), ...c.borde(x, 8, 11, 'raya', 0.14, 0.18), ...c.piso(x, 8, 0.14, 'raya', 0.18)];
  const moto = x => c.bloque(x, 0.3, 0.45, 1.7, 0.75, 'oscuro');
  return [
    ['hangar-fuselaje', 'Fuselaje chico oscuro al costado oriente del hangar', [...c.tanque([147.5, -63], [146.8, -56.5], 0.75, 0.3, 'oscuro'), ...c.bloque([146.9, -57.6], 1.2, 2.6, 0.7, 0.12, 'oscuro')]],
    ['seif-anexos', 'Anexos del norte de SEIF: techo gris acanalado y bloque terracota', [...c.rango(9, i => c.bloque(gris.at(-0.88 + i * 0.22, 0), 3.42, 0.9, gris.W * 0.92, 0.14, 'gris')).flat(), ...c.bloque(teja.centro, 3.42, teja.L * 0.9, teja.W * 0.86, 0.16, 'tejaClara')]],
    ['seif-crujias', 'Cinco crujías escalonadas en la cubierta grande', c.rango(5, i => c.bloque(seif.at(-0.8 + i * 0.4, 0), 9.62, seif.L * 0.185, seif.W * 0.95, 0.18 + i * 0.14, 'blanco')).flat()],
    ['velaria-poniente', 'Velaria blanca rectangular al sur de la Biblioteca, con dos carpas beige', [...c.boveda([-203, -184], 20, 11, 'blanco', 3.2, 1.6), ...c.carpas([[-209, -174.5], [-199.5, -173.5]], 3.4, 'beige', 2.4)]],
    ['biblioteca-tragaluz', 'Tragaluz oscuro grande en la Biblioteca', [...c.suelo([[-203.5, -234], [-177, -230.5], [-205.2, -204.5]], 'tejaClara', 6.88), ...c.tragaluz([-192.6, -222.6], 6.9, 6, 3.4, 'oscuro')]],
    ['cafeteria-azotea', 'Cafetería: dieciséis tragaluces, terraza gris y dos velarias triangulares', [...c.rango(16, i => c.bloque(c.mas(caf, -2.5 + (i % 4) * 1.65, -2.5 + Math.floor(i / 4) * 1.65), 7.62, 1.2, 1.2, 0.14, 'oscuro')).flat(), ...c.bloque([-187.5, -110.4], 5.05, 9.5, 6.6, 0.12, 'gris'), ...c.velaria([-212, -98.5], 5, 5, 'crema', 2.6), ...c.velaria([-193, -97.5], 5, 5, 'crema', 2.6)]],
    ['polifuncional-domos', 'Cinco domos blancos en el Polifuncional', c.domos([[-0.35, -0.55], [0.4, -0.5], [0, -0.05], [-0.4, 0.45], [0.35, 0.5]].map(([a, b]) => pol.at(a, b)), 13.45, 1, 'blanco')],
    ['aulas-ductos', 'Ductos en L en Aulas 1 y equipos en Aulas 2, 3 y 4', [...c.ductos(c.rango(6, i => { const o = -0.75 + i * 0.28; return [a1.at(o, -0.25), a1.at(o + 0.12, -0.25), a1.at(o + 0.12, 0.35)]; }), 10.65, 0.8, 0.6), ...largo(a2, 9.12, 6), ...largo(a3, 8.42, 7), ...largo(a4, 8.42, 6)]],
    ['otros-equipos', 'Equipos en Posgrado, Humanidades, Gobierno y Gimnasio', [...alto(pos, 8.82, 9), ...alto(hum, 8.12, 8), ...c.aires([gob.at(-0.4, -0.1), gob.at(0.1, -0.05), gob.at(0.45, 0.1)], 8.65, 2, 1.6, 1.1), ...c.aires([gim.at(0.3, -0.55), gim.at(0.3, 0.1), gim.at(0.2, 0.6)], 3.85, 1.8, 1.8, 1), ...c.techo([-157, 63.5], 5.4, 18, 'blanco', 3.4)]],
    ['cristo-rey-reticula', 'Azotea compartimentada en cuadrícula de Aulas Cristo Rey', [...c.rango(8, i => c.bloque(cri.at(-0.875 + i * 0.25, 0), 9.12, 0.35, cri.W * 0.72, 0.7, 'tejaClara')).flat(), ...[-0.62, 0, 0.62].flatMap(b => c.bloque(cri.at(0, b), 9.12, cri.L * 0.9, 0.35, 0.7, 'tejaClara'))]],
    ['posgrado-autos', 'Cuarta columna de autos al oriente de Posgrado', [...c.senda([[269, -149], [253.5, -31]], 5.4, 'asfalto', 0.13), ...c.autosEn(c.fila([269, -146], [254, -33], 42).filter((_, i) => i % 9 !== 4), 'u')]],
    ['pesados-motos', 'Dos filas de motos al sur de Laboratorios Pesados 1', [0, 2.6].flatMap(d => c.fila([45, -52.8 + d], [76, -48.9 + d], 24).filter((_, i) => (i + d) % 8 !== 5).flatMap(moto))],
    ['sur-autos', 'Estacionamiento del sur con tres filas continuas', c.autosEn([...c.fila([190, -36], [328, -18.5], 48), ...c.fila([194, -15.2], [326, 1.4], 46)].filter((_, i) => i % 11 !== 6), 'v')],
    ['canal-autos', 'Autos sobre pasto y tierra al oriente del canal', [...c.suelo([[-39, -21], [-13, -19], [-18, 26], [-40, 28]], 'tierra', 0.12), ...c.autosEn([...c.fila([-35.6, -17], [-37.4, 23], 13), ...c.fila([-15.6, -14], [-19, 20], 11)].filter((_, i) => i % 7 !== 3), 'u')]],
    ['gimnasio-estacionamiento', 'Más filas junto al Gimnasio y techumbre blanca al norte', [...c.techo([-99, 59], 28, 6, 'blanco', 2.9), ...c.autosEn([...c.fila([-108, 78.4], [-80, 80.4], 10), ...c.fila([-104, 94], [-84, 96.5], 7)], 'v')]],
    ['campo-guarnicion', 'Guarnición blanca del campo, rayas de tres canchas y bancas', [...p.linea(ovalo(61, 134, 28), 'raya', 0.35, 0.2), ...cancha(p, C, 50, 100, 0.2), ...[-24, 24].flatMap(d => p.borde(p.mas(C, 0, d), 48, 30, 'raya', 0.14, 0.2)), ...[-12, 12].flatMap(d => p.bloque(p.mas(C, 32.4, d), 0.1, 0.5, 5, 0.45, 'blanco'))], 0.105],
    ['poniente-fosas', 'Dos fosas de concreto y caseta técnica al poniente de la pista', [...fosa([-302, 134]), ...fosa([-303.5, 150]), ...c.caseta([-308, 222], 6.5, 9, {techo: 'concreto', h: 2.8})]],
    ['basquet-caseta', 'Caseta beige junto a las canchas de basquetbol', c.caseta([-150, 98.6], 3.4, 2.6, {techo: 'beige', muro: 'muroCrema'})],
    ['basquet-arboles', 'Hilera densa de árboles entre las dos canchas y en el bosque poniente', [...c.arboles(c.fila([-141.6, 107], [-146.4, 136], 8).map((q, i) => [...q, 2 + (i % 3) * 0.3])), ...c.arboleda([[-262, 42], [-172, 52], [-172, 76], [-216, 82], [-262, 76]], 7.5, 2.8)]],
    ['pasto-cancha', 'Cancha marcada en el pasto al surponiente de los edificios', cancha(c.con(0.22), [-199, 10], 22, 34, 0.17), 0.22],
    ['canal-concreto', 'Fondo angosto de concreto del canal y puente peatonal con barandal', [...c.senda([[-23, -231], [-42.4, -79], [-49, -1], [-58, 66]], 3.4, 'concreto', 0.17), ...c.piso([-27, -187], 17, 6, 'concretoClaro', 0.24), ...[-1, 1].flatMap(s => c.cerca([c.mas([-27, -187], -8, s * 3), c.mas([-27, -187], 8, s * 3)], 1.1))]],
    ['oriente-baldio', 'Vegetación más densa en el baldío oriente', c.arboleda([[284, -178], [340, -170], [358, -120], [352, -50], [330, -26], [280, -34], [286, -110]], 17, 2.4)],
  ];
};
