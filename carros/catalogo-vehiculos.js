// catalogo-vehiculos.js · Micros, trolebuses, autobuses, motos, camiones de carga y tráileres: los 30 primeros están aquí y los demás en vehiculos-pasaje.js, vehiculos-motos.js y vehiculos-carga.js. Sin three: lo usan el dibujo, el tráfico y las pruebas.
// El comentario al final de cada diseño dice en qué vehículo real se inspira (sólo como nota; la lista completa está en AUTOS_DE_REFERENCIA.md). En el mapa van sin marca, emblema, nombre de empresa, placa ni número.
//
// Medidas aproximadas en metros. L largo, W ancho, H alto, r radio de rueda. ejes: distancia de cada eje a la punta delantera; doble: ejes de llanta doble.
// Los tráileres son dos piezas articuladas: tractor (L) y remolque ({L, …}), que se enganchan sobre los ejes traseros del tractor.
import {CATALOGO, MEZCLA, MEZCLA_AVENIDA, tipoAlAzar} from './catalogo-carros.js';
import {AJUSTES, escoger} from './flotilla.js';
import {PASAJE as DE_PASAJE} from './vehiculos-pasaje.js';
import {MOTOS_NUEVAS} from './vehiculos-motos.js';
import {CARGA} from './vehiculos-carga.js';

const VERDE = '#1f7a4a', CLARO = '#5fae3e', BLANCO = '#f2f2ee', PLATA = '#b9bec1', NEGRO = '#1b1d1f', CREMA = '#e8dfc6';
/** [nombre, clase, forma]. */
const DISENOS = [
  // Micros: siempre con los colores de la foto que mandó Gabriel.
  ['Autobús urbano amarillo', 'micro', {L: 11.6, W: 2.5, H: 3.15, r: .5, ejes: [2.7, 8.65], fijo: '#ecd65a', frente: 'urbano', ventanas: 6, puertas: [[.35, 1.55], [9.55, 10.75]], bajo: null, defensa: VERDE, diagonales: [[3.3, 1.5, VERDE], [4.95, .5, BLANCO], [5.6, .75, CLARO], [7.2, .6, VERDE]], techo: [[3.4, .9, VERDE], [8.9, .8, BLANCO], [9.7, .9, VERDE]], peso: 3}],   // Marcopolo Torino, años dos mil (probable, por la foto)
  ['Microbús blanco y verde', 'micro', {L: 6.9, W: 2.2, H: 2.75, r: .39, ejes: [1.25, 5.25], fijo: BLANCO, frente: 'microbus', ventanas: 2, puertas: [[1.95, 2.75], [6.0, 6.65]], bajo: '#1f8a49', filete: PLATA, defensa: NEGRO, peso: 5}],   // Microbús con carrocería Caretta sobre chasis Chevrolet, años ochenta y noventa (probable, por la foto)
  // Autobuses de pasajeros
  ['Autobús urbano recto', 'autobus', {L: 11.2, W: 2.5, H: 3.1, r: .5, ejes: [2.6, 8.5], frente: 'urbano', ventanas: 6, puertas: [[.35, 1.55], [5.6, 6.9]], bajo: BLANCO, defensa: NEGRO, peso: 2.4}],   // Mercedes-Benz Boxer OF, desde 2005
  ['Autobús urbano mediano', 'autobus', {L: 8.6, W: 2.3, H: 2.95, r: .43, ejes: [1.95, 6.35], frente: 'mediano', ventanas: 4, puertas: [[.35, 1.35], [6.95, 7.9]], bajo: null, filete: BLANCO, defensa: NEGRO, peso: 3}],   // Volkswagen Volksbus 9.160, desde 2008
  ['Autobús foráneo alto', 'autobus', {L: 13.2, W: 2.6, H: 3.7, r: .52, ejes: [2.75, 9.35, 10.75], frente: 'foraneo', ventanas: 7, corridas: true, puertas: [[.45, 1.3]], bajo: null, cajuelas: true, filete: PLATA, foraneo: true, peso: 1.2}],   // Volvo 9700, desde 2008
  ['Autobús foráneo clásico', 'autobus', {L: 12.0, W: 2.5, H: 3.2, r: .5, ejes: [2.2, 8.4, 9.7], frente: 'clasico', ventanas: 7, puertas: [[.4, 1.2]], bajo: PLATA, acanalado: true, cajuelas: true, defensa: '#a9b0b5', foraneo: true, peso: .7}],   // DINA Olímpico, años setenta y ochenta
  ['Autobús foráneo de dos pisos', 'autobus', {L: 14.0, W: 2.6, H: 4.1, r: .52, ejes: [2.3, 9.7, 11.05], frente: 'dospisos', ventanas: 7, corridas: true, puertas: [[.5, 1.4]], bajo: null, pisos: 2, foraneo: true, peso: .8}],   // Marcopolo Paradiso 1800 DD, desde 2011
  ['Autobús de cofre para personal', 'autobus', {L: 10.6, W: 2.44, H: 3.1, r: .49, ejes: [1.05, 7.6], frente: 'cofre', ventanas: 8, puertas: [[2.15, 3.0]], bajo: null, filete: NEGRO, defensa: NEGRO, peso: 1.4}],   // Blue Bird Vision, desde 2004
  // Motos, con conductor
  ['Moto de trabajo con caja', 'moto', {L: 2.03, b: 1.29, r: .3, asiento: .78, estilo: 'trabajo', caja: true, ropa: '#3b4550', peso: 5}],   // Italika FT150, desde 2008
  ['Motoneta deportiva', 'moto', {L: 1.87, b: 1.3, r: .24, asiento: .79, estilo: 'scooter', ropa: '#5a2d33', peso: 3.5}],   // Italika DS150, desde 2010
  ['Motoneta clásica redonda', 'moto', {L: 1.86, b: 1.34, r: .24, asiento: .79, estilo: 'clasica', ropa: '#b7ad98', peso: 1.2}],   // Vespa Primavera 150, desde 2014
  ['Moto semiautomática', 'moto', {L: 1.92, b: 1.23, r: .29, asiento: .76, estilo: 'semi', ropa: '#2f5d50', peso: 2.5}],   // Honda Wave 110, desde 2010
  ['Moto urbana sin carenado', 'moto', {L: 2.02, b: 1.36, r: .3, asiento: .805, estilo: 'naked', ropa: '#26292e', peso: 3}],   // Bajaj Pulsar NS200, desde 2012
  ['Moto deportiva carenada', 'moto', {L: 1.99, b: 1.37, r: .3, asiento: .785, estilo: 'deportiva', ropa: '#1f2226', peso: 1.4}],   // Kawasaki Ninja 400, 2018 a 2023
  ['Moto de doble propósito', 'moto', {L: 2.1, b: 1.36, r: .33, asiento: .84, estilo: 'doble', ropa: '#4b5a3c', peso: 2}],   // Honda XR150L, desde 2015
  ['Moto custom baja', 'moto', {L: 2.33, b: 1.63, r: .33, asiento: .68, estilo: 'custom', ropa: '#1b1b1d', peso: .9}],   // Harley-Davidson Softail Standard, desde 2020
  // Camiones de carga
  ['Volteo pesado de tres ejes', 'carga', {L: 8.6, W: 2.5, H: 3.25, r: .52, ejes: [1.3, 6.35, 7.65], cabina: 'trompuda', cofre: 1.75, parrilla: 'vertical', carga: 'volteo', cajaZ: [3.55, 8.6], tono: '#e0a714', defensa: NEGRO, peso: 2.2}],   // International WorkStar 7600, 2008 a 2018 (probable, por la foto)
  ['Volteo mediano ochentero', 'carga', {L: 6.6, W: 2.4, H: 2.75, r: .48, ejes: [1.0, 5.1], cabina: 'trompuda', cofre: 1.2, ancha: true, bajaCab: 2.3, parrilla: 'marco', carga: 'volteo', cajaZ: [3.0, 6.6], cajaTono: '#8b9195', defensa: BLANCO, peso: 1.8}],   // Ford F-600, 1980 a 1991
  ['Camión chato de caja chica', 'carga', {L: 6.0, W: 2.1, H: 2.95, r: .39, ejes: [1.1, 4.45], cabina: 'chata', bajaCab: 2.2, carga: 'seca', cajaZ: [1.85, 6.0], peso: 3}],   // Isuzu ELF 400, desde 2008
  ['Camión chato de caja larga', 'carga', {L: 9.4, W: 2.45, H: 3.6, r: .5, ejes: [1.3, 6.7], cabina: 'chata', bajaCab: 2.7, carga: 'seca', cajaZ: [2.2, 9.4], peso: 2.4}],   // Hino Serie 500, desde 2008
  ['Camión de redilas', 'carga', {L: 7.2, W: 2.35, H: 2.95, r: .46, ejes: [1.0, 5.4], cabina: 'trompuda', cofre: 1.25, ancha: true, bajaCab: 2.25, parrilla: 'marco', carga: 'redilas', cajaZ: [3.0, 7.2], defensa: '#a9b0b5', peso: 2.2}],   // Chevrolet Kodiak, 1990 a 2002
  ['Pipa de agua', 'carga', {L: 8.4, W: 2.45, H: 3.0, r: .5, ejes: [1.2, 6.2, 7.5], cabina: 'trompuda', cofre: 1.5, integrada: true, parrilla: 'marco', carga: 'pipa', cajaZ: [3.35, 8.4], cajaTono: '#e6e8e6', defensa: null, peso: 1.6}],   // Freightliner M2 106, desde 2003
  ['Revolvedora de concreto', 'carga', {L: 8.8, W: 2.5, H: 3.75, r: .52, ejes: [1.35, 6.3, 7.6], cabina: 'trompuda', cofre: 1.7, parrilla: 'malla', carga: 'olla', cajaZ: [3.4, 8.8], defensa: NEGRO, peso: 1.2}],   // Mack Granite, desde 2002
  ['Recolector de basura', 'carga', {L: 8.6, W: 2.5, H: 3.3, r: .5, ejes: [1.2, 6.2], cabina: 'trompuda', cofre: 1.45, integrada: true, parrilla: 'barras', carga: 'recolector', cajaZ: [3.25, 8.6], defensa: null, peso: 1.4}],   // International DuraStar 4300, 2002 a 2018
  // Tráileres
  ['Tráiler de góndola con lona', 'trailer', {L: 7.6, W: 2.5, H: 3.0, r: .52, ejes: [1.35, 5.65, 6.95], cabina: 'trompuda', cofre: 2.05, dormitorio: .95, parrilla: 'malla', escapes: 1, tono: '#ecebe6', defensa: 'pintura', remolque: {L: 11.6, H: 3.75, tipo: 'gondola', tono: '#d9d6cb', faja: VERDE}, peso: 2.2}],   // Kenworth T800, 1986 a 2020 (probable, por la foto)
  ['Tráiler clásico de cofre largo', 'trailer', {L: 8.2, W: 2.5, H: 3.1, r: .52, ejes: [1.25, 6.2, 7.5], cabina: 'trompuda', cofre: 2.45, dormitorio: 1.5, parrilla: 'vertical', escapes: 2, defensa: '#c3c9cd', remolque: {L: 14.0, H: 4.0, tipo: 'seca'}, peso: 1.8}],   // Kenworth W900, desde 1990
  ['Tráiler aerodinámico', 'trailer', {L: 7.8, W: 2.5, H: 3.1, r: .52, ejes: [1.3, 5.85, 7.1], cabina: 'trompuda', cofre: 1.6, integrada: true, dormitorio: 1.8, alto: 3.9, parrilla: 'barras', remolque: {L: 14.6, H: 4.05, tipo: 'seca'}, peso: 2.4}],   // Freightliner Cascadia, desde 2008
  ['Tráiler con contenedor', 'trailer', {L: 7.6, W: 2.5, H: 3.05, r: .52, ejes: [1.3, 5.65, 6.95], cabina: 'trompuda', cofre: 1.65, integrada: true, dormitorio: 1.0, parrilla: 'panal', remolque: {L: 12.4, H: 3.95, tipo: 'contenedor'}, peso: 2}],   // International ProStar, 2007 a 2017
  ['Tráiler de tanque', 'trailer', {L: 7.7, W: 2.5, H: 3.1, r: .52, ejes: [1.3, 5.75, 7.05], cabina: 'trompuda', cofre: 1.6, integrada: true, dormitorio: 1.2, alto: 3.5, parrilla: 'malla', remolque: {L: 12.8, H: 3.55, tipo: 'tanque', tono: '#c9ced1'}, peso: 1.6}],   // Kenworth T680, desde 2012
  ['Tráiler chato de plataforma', 'trailer', {L: 6.1, W: 2.5, H: 3.7, r: .52, ejes: [1.4, 4.95], cabina: 'chata', dormitorio: 0, parrilla: 'barras', remolque: {L: 13.0, H: 2.7, tipo: 'plataforma'}, peso: 1.2}],   // Scania Serie R, desde 2004
];
export const VEHICULOS = Object.fromEntries([...DISENOS, ...DE_PASAJE, ...MOTOS_NUEVAS, ...CARGA].map(([nombre, clase, f], n) => {
  const e = {nombre, clase, ancho: f.W ?? .78, ...f, largo: f.L}; let partes = [[0, f.L]];
  if (f.remolque) { // La quinta rueda va entre los ejes traseros del tractor; el remolque la monta con el perno a 0,95 m de su frente.
    const ej = f.ejes.slice(1), quinta = ej.reduce((a, b) => a + b, 0) / ej.length, total = quinta - .95 + f.remolque.L, r3 = v => +v.toFixed(3); e.quinta = quinta; e.largo = r3(total); partes = [[r3(total / 2 - f.L / 2), f.L], [r3(-total / 2 + f.remolque.L / 2), f.remolque.L]]; }
  /** Piezas de adelante a atrás: [centro respecto al del vehículo, largo]. */
  if (n >= DISENOS.length) e.nuevo = true; return ['v' + String(n + 1).padStart(2, '0'), {...e, partes}];
}));
export const esMoto = t => VEHICULOS[t]?.clase === 'moto';
/** Carga y tráileres: sólo circulan de frente por la avenida grande (via 'central'). */
export const esPesado = t => VEHICULOS[t]?.clase === 'carga' || VEHICULOS[t]?.clase === 'trailer';
/** Articulados, trolebuses, dos pisos y foráneos: también sólo por la avenida grande. */
export const soloCentral = t => esPesado(t) || ((e) => !!(e?.solo || e?.trole || e?.foraneo))(VEHICULOS[t]);

// Lo que circula en esta visita: un grupo de cada clase (flotilla.js). Los dos micros de las fotos de Gabriel, v01 y v02, siempre están.
const grupo = (filtro, n, sal, fijos = []) => { const l = Object.entries(VEHICULOS).filter(([id, e]) => filtro(e, id)).map(([id, e]) => [id, e.peso]), de = l.filter(p => fijos.includes(p[0])), r = [...de, ...escoger(l.filter(p => !fijos.includes(p[0])), n - de.length, sal)], s = r.reduce((t, p) => t + p[1], 0); return r.map(([id, p]) => [id, p / s]); };
const pasajero = e => e.clase === 'micro' || e.clase === 'autobus', nm = Math.max(1, Math.round(AJUSTES.pesados * .35)), junta = (a, pa, b) => [...a.map(([id, p]) => [id, p * pa]), ...b.map(([id, p]) => [id, p * (1 - pa)])];
const URBANOS = grupo((e, id) => pasajero(e) && !soloCentral(id), Math.ceil(AJUSTES.pasaje * .55), 11, ['v01', 'v02']), PASAJE = junta(URBANOS, .6, grupo((e, id) => pasajero(e) && soloCentral(id), Math.floor(AJUSTES.pasaje * .45), 12)), PESADOS = junta(grupo(e => e.clase === 'carga', AJUSTES.pesados - nm, 13), .66, grupo(e => e.clase === 'trailer', nm, 14));
export const MOTOS = grupo(e => e.clase === 'moto', AJUSTES.motos, 15);
export const motoAlAzar = u => tipoAlAzar(u, MOTOS);
/** Qué circula por cada vía. `u` va de 0 a 1. central: la avenida grande, de frente; avenida: la calle principal, de frente; calle: las vueltas y el campus, sólo con autos. */
export function tipoEnVia(u, via) {
  if (via === 'central') return u < .16 ? tipoAlAzar(u / .16, PESADOS) : u < .3 ? tipoAlAzar((u - .16) / .14, PASAJE) : tipoAlAzar((u - .3) / .7, MEZCLA_AVENIDA);
  if (via === 'avenida') return u < .08 ? tipoAlAzar(u / .08, URBANOS) : tipoAlAzar((u - .08) / .92, MEZCLA_AVENIDA);
  return tipoAlAzar(u, MEZCLA_AVENIDA);
}
/** Todo lo que puede salir en esta visita. */
export const enUso = () => [...new Set([...MEZCLA, ...MEZCLA_AVENIDA, ...MOTOS, ...PASAJE, ...PESADOS].map(p => p[0]))];
export const largoDeTipo = t => (CATALOGO[t] ?? VEHICULOS[t])?.largo;

const P_CAMION = ['#eeeeea', '#e4e5e3', '#f0efe8', '#a5191f', '#c0392b', '#1f3f7a', '#2f62a0', '#e0a714', '#d9742b', '#1f5a3c', '#3c8a5a', '#1b1d20', '#5c6166', '#7a2a2f'], P_MOTO = ['#a8231f', '#16181b', '#1d4f8f', '#d9d9d6', '#e0b21c', '#d4611f', '#2f7a3f', '#5c6166', '#7fb8c9', '#7b1f3a'], P_CAJA = ['#eeeeea', '#e4e5e3', '#d5d8d9', '#b9bec1', '#a5191f', '#1f3f7a', '#1f5a3c', '#c96a24'];
const de = (l, u) => l[Math.floor((u % 1) * l.length) % l.length];
/** Pintura de un vehículo; los micros llevan siempre la suya. `parte` 1 es el remolque, que se pinta aparte. */
export function pinturaDeVehiculo(tipo, u, parte = 0) { const e = VEHICULOS[tipo]; if (e.fijo) return e.fijo; if (e.tonos && !parte) return de(e.tonos, u); if (parte) return e.remolque.tipo === 'gondola' || e.remolque.tipo === 'tanque' ? de(['#d9d6cb', '#c9ced1', '#e4e5e3', '#8b9195'], u * 7.3) : de(P_CAJA, u * 7.3); return de(e.clase === 'moto' ? P_MOTO : P_CAMION, u); }
