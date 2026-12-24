// Detalle fino de la ESFM: escribe detalle-50-zonas.json. Uso: node campus-esfm/detalle-50-zonas.mjs
import {abrirObra, pabellon, cinta, persianas, pasosTechados, tramoCorto, cafeteria, N} from '../generador-planteles/piezas-fachada.mjs';

const O = 'OpenStreetMap (planta)', Z = 'fotos y croquis del IPN del conjunto de ESIME Zacatenco';
const o = await abrirObra('esfm'), {ed} = o;
pabellon(o, ed['edificio-9'], {numero: 9, testero: 'ladrillo', fuente: O});
{
  const e = ed.biblioteca, m = {clase: 'ilustrativo', fuente: [O, 'sin foto de la fachada; se usa el lenguaje de los edificios vecinos']};
  o.cuerpo(e, {...m, que: 'Volumen de la biblioteca'}, {alto: 2 * N, muro: 'ladrillo'});
  o.fachadas(e, {...m, que: 'Ventana corrida con antepecho de tabique y estructura de acero'}, f => cinta(f, {pisos: 2, vano: 5, mod: 4, muro: 'ladrillo'}), {corto: tramoCorto({pisos: 2})});
  o.entradas(e, {...m, que: 'Entrada de la biblioteca'}); o.equipo(e);
}
{
  const e = ed.laboratorios, m = {clase: 'ilustrativo', fuente: [O, 'sin foto de la fachada; se usa el lenguaje de los edificios vecinos']};
  o.cuerpo(e, {...m, que: 'Volumen de los laboratorios en su huella escalonada'}, {alto: 2 * N, muro: 'ladrillo'});
  o.fachadas(e, {...m, que: 'Cancelería con antepecho de panel y persianas en los muros al sur'}, f => [...cinta(f, {pisos: 2, vano: 4.7, mod: 4}), ...(f.rumbo === 'sur' ? persianas(f, {y0: 0, pisos: 2, vano: 4.7}) : [])], {corto: tramoCorto({pisos: 2})});
  o.entradas(e, {...m, que: 'Entrada de los laboratorios'}); o.equipo(e);
}
cafeteria(o, ed['cafeteria-9'], {clase: 'ilustrativo', fuente: [O, 'sin foto; barra, toldos y mesas supuestos']});
pasosTechados(o, [], ['way/293890226'], [Z, O]);
o.andadores();
await o.guardar('Detalle fino de la ESFM por 50 zonas. Planta de OpenStreetMap; el edificio 9 se dibuja por analogía con los edificios gemelos de ESIME Zacatenco y lo demás es ilustrativo. Sin levantamiento de campo.');
