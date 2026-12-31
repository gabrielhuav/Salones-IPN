// catalogo-carros.js · Todos los autos: los 220 de autos-base.js, los clásicos de autos-clasicos.js, los de autos-recientes.js y los hechos con fotos de autos-modernos.js. Sin three: lo usan el dibujo, el tráfico y las pruebas.
// En el mapa van sin marca, emblema ni nombre comercial. En qué auto real se inspira cada uno se anota sólo en los comentarios de esos archivos, en AUTOS_DE_REFERENCIA.md y en las láminas.
import {DISENOS} from './autos-base.js';
import {CLASICOS, CLASICOS_DE_BASE} from './autos-clasicos.js';
import {RECIENTES} from './autos-recientes.js';
import {MODERNOS} from './autos-modernos.js';
import {SERVICIO} from './autos-servicio.js';
import {construir, desdeRenglon, desdeFoto} from './construir.js';
import {AJUSTES, escoger, mezclar} from './flotilla.js';
import {LUGARES, HASTA_1969, DE_1970_A_1989, DE_1990_A_2003} from './frecuencia.js';

/** Todos los diseños por su clave. Cada uno se arma la primera vez que se pide. */
export const CATALOGO = {};
const armados = new Map(), pedir = (id, armar) => { let e = armados.get(id); if (!e) armados.set(id, e = armar()); return e; }, perezoso = (id, armar) => Object.defineProperty(CATALOGO, id, {enumerable: true, configurable: true, get: () => pedir(id, armar)});
const clave = n => 'd' + String(n).padStart(3, '0'), pesos = new Map(), viejos = new Set(CLASICOS_DE_BASE.split(' '));
DISENOS.forEach((d, n) => { const id = clave(n + 1), o = d.at(-1); perezoso(id, () => construir(d)); pesos.set(id, [o.peso ?? {sedan: 1.4, hatch: 1.3, suv: 1.1, vagon: .5, cupe: .35, minivan: .5, pickup: .8, van: .35}[d[1]], d[1] === 'van' ? 'van' : d[1] === 'pickup' ? 'pickup' : '', viejos.has(id)]); });
const sumar = (filas, desde, clasico, leer = desdeRenglon) => filas.forEach((f, n) => { if (!f) return; const id = clave(desde + n), peso = +(/ peso:([\d.]+)/.exec(f)?.[1] ?? 1); perezoso(id, () => leer(f, desde + n)); pesos.set(id, [peso, /^v[n0]/.test(f) ? 'van' : /^p[ik0-9]/.test(f) ? 'pickup' : '', clasico]); });
sumar(CLASICOS, DISENOS.length + 1, true); sumar(RECIENTES, DISENOS.length + CLASICOS.length + 1, false, (f, n) => (/^(sedan|hatch|suv) /.test(f) ? desdeFoto : desdeRenglon)(f, n)); sumar(MODERNOS, DISENOS.length + CLASICOS.length + RECIENTES.length + 1, false, desdeFoto);
export const CUANTOS = {base: DISENOS.length, clasicos: CLASICOS.filter(Boolean).length, recientes: RECIENTES.length, modernos: MODERNOS.length, servicio: SERVICIO.filter(s => !s[3].v).length, hasta: DISENOS.length + CLASICOS.length + RECIENTES.length};
/** ¿Es un auto que se dejó de hacer antes de 1995? */
export const esClasico = id => !!pesos.get(id)?.[2];

// Taxis de la Ciudad de México: rosa de la línea de las puertas hacia arriba, blanco abajo, rótulos TAXI y CDMX y copete blanco (manual de cromática de SEMOVI).
export const TAXIS = {   // Nissan Tsuru (B13), 1992 a 2017; Nissan Versa (N17) y V-Drive, 2012 a 2023; Chevrolet Aveo, 2008 a 2017; Hyundai Grand i10 sedán, desde 2015; Dodge Attitude, 2015 a 2023
  taxi1: 'Sedán cuadrado de los noventa', taxi2: 'Sedán económico alto', taxi3: 'Sedán subcompacto 2010', taxi4: 'Sedán citadino coreano', taxi5: 'Sedán económico angosto 2016'};
const taxi = (e, de, nombre, librea) => ({...e, nombre, de, moldura: false, defensa: librea ? e.defensa : undefined, cromada: false, bitono: undefined, techoTono: undefined, franjas: undefined, madera: undefined, peso: 0, taxi: true, ...(librea ? {librea} : {})});
for (const [id, de] of Object.entries(TAXIS)) { const base = clave(DISENOS.findIndex(d => d[0] === de) + 1); perezoso(id, () => taxi(CATALOGO[base], base, 'Taxi · ' + de.toLowerCase())); }
/** Taxis y peseras de otras épocas. Son libreas de diseños que ya están en el catálogo: no se cuentan como diseños. [diseño del que salen, nombre, librea]. */
const ROJO = '#a3202c', DORADO = '#c9a35a', cocodrilo = {alto: '#17181a', bajo: '#2f7a4a', triangulos: true}, cotorra = {alto: '#e8c22e', bajo: '#2f8a4a'}, coral = {alto: '#f0f0eb', bajo: '#e8694a'}, canario = {alto: '#f0f0eb', bajo: '#edc52f'}, ecologico = {alto: '#f0f0eb', bajo: '#3c9a55'}, sitio = {alto: '#f0f0eb', bajo: '#7a2a2f', franja: '#d9b34a'}, dorado = {alto: DORADO, bajo: ROJO}, pesera = {alto: '#f0f0eb', bajo: '#8fc07f', copete: false};
export const TAXIS_DE_EPOCA = {
  tz01: ['d284', 'Taxi cocodrilo de los cincuenta', cocodrilo], tz02: ['d267', 'Taxi cocodrilo redondo', cocodrilo], tz03: ['d288', 'Taxi cocodrilo de aletas', cocodrilo],   // Ford Fairlane 500, 1957; Chevrolet Styleline, 1949 a 1952; Dodge Coronet, 1955 y 1956
  tz04: ['d335', 'Taxi cotorra', cotorra], tz05: ['d374', 'Taxi cotorra mediano', cotorra], tz06: ['d423', 'Taxi cotorra chico', cotorra],   // Chevrolet Biscayne, 1961 y 1962; Ford Fairlane, 1962 a 1965; Opel Rekord, 1963 a 1966
  tz07: ['d339', 'Taxi coral', coral], tz08: ['d472', 'Taxi coral grande', coral], tz09: ['d495', 'Taxi coral mediano', coral],   // Chevrolet Biscayne, 1966 y 1967; Chevrolet Impala, 1971 a 1973; Dodge Dart, 1970 a 1973
  tz10: ['d197', 'Taxi amarillo de los setenta', canario], tz11: ['d550', 'Taxi amarillo de cuatro puertas', canario], tz12: ['d197', 'Taxi ecológico', ecologico], tz13: ['d001', 'Taxi ecológico de cuatro puertas', ecologico], tz14: ['d553', 'Taxi ecológico cuadrado', ecologico],   // Volkswagen Sedán; Datsun Sunny B210; Volkswagen Sedán; Nissan Tsuru (B13); Nissan Tsuru I (B11)
  tz15: ['d001', 'Taxi rojo y dorado', dorado], tz16: ['d015', 'Taxi rojo y dorado alto', dorado], tz17: ['d492', 'Taxi de sitio', sitio],   // Nissan Tsuru (B13), 2008; Chevrolet Aveo, 2008 a 2017; Chevrolet Nova, 1968 a 1974
  tz18: ['d710', 'Combi pesera', pesera], tz19: ['d216', 'Combi pesera de los noventa', pesera]};   // Volkswagen Combi T2; Volkswagen Combi
for (const [id, [base, nombre, librea]] of Object.entries(TAXIS_DE_EPOCA)) perezoso(id, () => taxi(CATALOGO[base], base, nombre, librea));
// Patrullas, ambulancias y demás servicios: s01… Llevan siempre sus colores. Las variantes son el mismo cuerpo con los colores de otra corporación y no se cuentan.
SERVICIO.forEach(([f, nombre, fijo, s], n) => { const id = 's' + String(n + 1).padStart(2, '0'); perezoso(id, () => ({...desdeFoto(f, id), nombre, fijo, servicio: s, variante: !!s.v})); });
/** Los de servicio de esta visita, unos cuantos. */
const deServicio = escoger(SERVICIO.map((s, n) => ['s' + String(n + 1).padStart(2, '0'), s[3].p]), Math.max(2, Math.round(AJUSTES.autos * .07)), 6);
// Qué tan seguido sale cada uno: manda el lugar en la lista de los más vistos en México; luego, qué tan viejo es. Los de lujo y los exóticos casi no salen y los anteriores a 1970, rara vez.
const LUGAR = new Map(LUGARES.split(' ').map(t => { const [id, l] = t.split('.'); return ['d' + id, +l]; })), claves = t => new Set(t.split(' ').map(id => 'd' + id)), muyViejos = claves(HASTA_1969), ochenteros = claves(DE_1970_A_1989), noventeros = claves(DE_1990_A_2003);
const porLugar = l => l > 365 ? .04 : l > 330 ? .16 : l > 300 ? .2 : .6 + 10 * Math.exp(-l / 55), porEdad = id => muyViejos.has(id) ? .03 : ochenteros.has(id) ? .14 : noventeros.has(id) ? .6 : 1, cuantosHay = new Map(); for (const l of LUGAR.values()) cuantosHay.set(l, (cuantosHay.get(l) ?? 0) + 1);
/** Peso de un auto en el tráfico y en los estacionamientos. */
export const frecuenciaDe = id => LUGAR.has(id) ? porLugar(LUGAR.get(id)) / Math.sqrt(cuantosHay.get(LUGAR.get(id))) * porEdad(id) : .5 * (pesos.get(id)?.[0] ?? 0);
const grupoDe = id => LUGAR.has(id) ? 0 : muyViejos.has(id) ? 3 : ochenteros.has(id) || noventeros.has(id) ? 2 : 1, listaDe = g => [...pesos.keys()].filter(id => grupoDe(id) === g).map(id => [id, frecuenciaDe(id)]);
const mezclaDe = (cuales, tipo) => cuales.map(id => { const t = pesos.get(id)[1]; return [id, frecuenciaDe(id) * (tipo === 'avenida' ? (t === 'van' ? 2 : t === 'pickup' ? 1.2 : 1) : t === 'van' ? .5 : 1)]; });
const na = AJUSTES.autos, [vistos, otros, viejitos, reliquia] = [.8, .14, .05, .01].map((p, g) => escoger(listaDe(g), Math.max(1, Math.round(na * p)), g + 1).map(p => p[0])), modernos = Object.keys(TAXIS).map(id => [id, 1]);
const deEpoca = escoger(Object.keys(TAXIS_DE_EPOCA).map(id => [id, /^tz1[2-6]$/.test(id) ? 1 : .15]), 3, 5);
const armarMezcla = (tipo, taxis, viejosTaxis, servicio) => mezclar([[mezclaDe(vistos, tipo), .868 - taxis - viejosTaxis - servicio], [deServicio, servicio], [mezclaDe(otros, tipo), .09], [mezclaDe(viejitos, tipo), .039], [mezclaDe(reliquia, tipo), .003], [modernos, taxis], [deEpoca, viejosTaxis]]);
/** Reparto aproximado del parque en esta visita: [diseño, probabilidad]. En la avenida hay taxis y más vehículos de trabajo. */
export const MEZCLA = armarMezcla('calle', .008, .004, .004), MEZCLA_AVENIDA = armarMezcla('avenida', .12, .012, .022);
export function tipoAlAzar(u, lista = MEZCLA) { for (const [tipo, peso] of lista) if ((u -= peso) < 0) return tipo; return lista[0][0]; }

/** Pinturas más comunes, repetidas según se ven en la calle (blancos, platas, grises y negros), y otras menos frecuentes. */
export const PINTURAS = ['#e9e9e5', '#eeeeea', '#e4e5e3', '#dfe2e2', '#b4b9bd', '#c0c4c6', '#a5aaae', '#8b9195', '#70767b', '#5c6166', '#44494e', '#1b1d20', '#24272b', '#101214', '#8f1a1f', '#b3262b', '#c23a2e', '#5b2127', '#243f6b', '#2f62a0', '#5b8db5', '#1f4a4f', '#3f5a43', '#6b7a5a', '#a99f8c', '#c9bda3', '#8a6f55', '#5a4636', '#b8622a', '#cf9a2e'];
const PESOS = [6, 5, 5, 4, 5, 4, 4, 3, 4, 3, 3, 4, 3, 3, 2, 2, 1, 1, 2, 2, 1, 1, 1, 1, 2, 1, 1, 1, 1, .6], CLARAS = 7;
const SUMAS = PESOS.map((_, i) => PESOS.slice(0, i + 1).reduce((a, b) => a + b, 0)), elegirPintura = (u, n) => { let t = u * SUMAS[n - 1]; for (let i = 0; i < n; i++) if ((t -= PESOS[i]) < 0) return PINTURAS[i]; return PINTURAS[0]; };
/** Colores de época para los clásicos: pasteles y cremas de los cincuenta, mostazas, naranjas y verdes de los setenta, y beiges y vinos de los ochenta. */
const DE_EPOCA = [
  [1945, ['#17181a', '#2c3a2f', '#3a1f24', '#4a4640', '#26324a', '#6b6a58', '#7d7a70', '#c9bd9a', '#5c3b2a', '#3f5a4a']],
  [1962, ['#ece8d8', '#7fb7b0', '#8fb8d0', '#17181a', '#d8c98f', '#b5433a', '#5f8f7a', '#c9cdca', '#e0b9a0', '#3a5f8a', '#6b2a30', '#a9c0a0', '#e4e1d6', '#4a4f55']],
  [1980, ['#eceae0', '#d9a52e', '#c8622a', '#6f7a3a', '#a8c04a', '#2f62a0', '#8fb0cc', '#b3262b', '#6a4630', '#cbb994', '#a88a4a', '#17181a', '#b9bdbf', '#2f5a3f', '#efe3b0', '#5b2127']],
  [1992, ['#eceae4', '#cfc3a6', '#b4b9bd', '#70767b', '#243f6b', '#5b2127', '#b3262b', '#6b5442', '#b7a27c', '#17181a', '#7fa3bd', '#3f5a43', '#e4e5e3', '#8f1a1f']]];
/** Color de un auto. Los de hoy pueden salir en cualquiera de los treinta tonos; las camionetas de pasajeros y de carga, cuatro de cada cinco veces en uno claro. Los clásicos usan los de su época y los taxis llevan el suyo. */
const paletas = new Map(), paletaDe = tipo => { let p = paletas.get(tipo); if (p === undefined) { const e = CATALOGO[tipo]; paletas.set(tipo, p = e?.fijo ? [e.fijo] : e?.taxi ? ['#ffffff'] : e?.epoca < 1992 ? DE_EPOCA.find(d => e.epoca < d[0])[1] : e?.base === 'van' ? 'van' : null); } return p; };
export const pinturaDe = (tipo, u) => { const p = paletaDe(tipo); if (p === null) return elegirPintura(u, PINTURAS.length); if (p === 'van') return u < .8 ? elegirPintura(u / .8, CLARAS) : elegirPintura((u - .8) / .2, PINTURAS.length); return p[Math.floor(u * p.length) % p.length]; };
