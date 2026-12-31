// trafico.js · Tráfico alrededor de la UPIIP: la carretera 199, el camino al aeropuerto y la vialidad del oriente, los mismos de trazo.mjs. Sólo vista.
// Dentro del predio no hay calles modeladas: ahí sólo se ven los autos estacionados de la explanada sur.
import {CONTEXTO} from 'trazo';
import {suavizar} from 'geometria';

export const datosDeTrafico = autos => ({
  vias: CONTEXTO.map((c, i) => ({puntos: suavizar(c.puntos, 6), tipo: 'avenida', y: .03 + i * .012, carril: c.ancho / 4})), muros: [], fijos: autos, plazas: [], predio: [],
  union: 6, // la carretera mide 17 m: las otras dos vías se unen a su eje desde la orilla
});
