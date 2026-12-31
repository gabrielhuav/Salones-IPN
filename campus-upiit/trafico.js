// trafico.js · Tráfico en las calles que rodean a la UPIIT y en su acceso vehicular, los mismos de contexto.json y trazo.mjs. Sólo vista.
// OpenStreetMap no dice los sentidos: cada calle se recorre en los dos. Los edificios vecinos cuentan como muros.
import {CALLE, EDIFICIOS} from 'trazo';

export const datosDeTrafico = contexto => ({
  vias: [...contexto.calles.map(c => ({puntos: c.puntos, tipo: c.ancho >= 6 ? 'avenida' : 'servicio', y: -.008, carril: Math.min(2, c.ancho / 4), v: c.ancho >= 6 ? 8 : undefined})), {puntos: CALLE.puntos, tipo: 'servicio', y: .115}],
  muros: [...contexto.vecinos, ...contexto.camellones, ...EDIFICIOS.map(e => e.contorno)], fijos: [], plazas: [], predio: [], union: 4.5,
});
