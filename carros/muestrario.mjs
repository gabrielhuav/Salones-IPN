// muestrario.mjs · Catálogo completo con notas (notas.mjs) y dibujo de cada diseño. Lo usan las láminas, la lista AUTOS_DE_REFERENCIA.md y las pruebas; no va en el mapa.
import {pinturaDe} from './catalogo-carros.js';
import {pinturaDeVehiculo} from './catalogo-vehiculos.js';
import {tallerDeCarros} from './carros-dibujo.js';
import {vehiculo} from './vehiculos-dibujo.js';
import {CATALOGO, VEHICULOS} from './notas.mjs';
export * from './notas.mjs';
export const geometriaDe = (id, fino, parte = 0) => CATALOGO[id] ? tallerDeCarros().geometria(id, fino) : vehiculo(id, fino, parte), materialDe = () => tallerDeCarros().mat;
export const pinturaDeTipo = (id, u, parte = 0) => CATALOGO[id] ? pinturaDe(id, u) : pinturaDeVehiculo(id, u, parte), parteDe = id => VEHICULOS[id] ? VEHICULOS[id].partes.map(([z], k) => [k, z]) : [[0, 0]];
