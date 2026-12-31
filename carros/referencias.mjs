// referencias.mjs · Escribe AUTOS_DE_REFERENCIA.md a partir de los comentarios del código: node carros/referencias.mjs
import fs from 'node:fs';
import path from 'node:path';
import {existsSync} from 'node:fs';
import {registerHooks} from 'node:module';
import {fileURLToPath, pathToFileURL} from 'node:url';
const aqui = path.dirname(fileURLToPath(import.meta.url)), tres = process.env.THREE_JS || ['../campus/vendor/three.module.min.js', '../campus-escom/vendor/three.module.js'].map(r => path.join(aqui, r)).find(existsSync);
registerHooks({resolve: (n, c, s) => n === 'three' ? {url: pathToFileURL(tres).href, format: 'module', shortCircuit: true} : s(n, c)});
const {todos, notaDe, datoDe, CATALOGO, VEHICULOS, CUANTOS} = await import('./muestrario.mjs'), {esClasico} = await import('./catalogo-carros.js');
const ids = todos(), num = id => +id.slice(1), fila = id => { const [n, a] = notaDe(id); return `| ${id} | ${datoDe(id).nombre} | ${n} | ${a} |`; }, tabla = l => ['| Clave | Nombre en el código | Vehículo original en que se inspira | Años |', '|---|---|---|---|', ...l.map(fila)].join('\n'), d = ids.filter(id => /^d/.test(id)), v = c => Object.keys(VEHICULOS).filter(id => c.includes(VEHICULOS[id].clase)), sinTaxi = [...d, ...Object.keys(VEHICULOS)], prob = sinTaxi.filter(id => /probable/.test(notaDe(id)[1]));
const partes = [['Autos y camionetas que ya estaban', d.filter(id => num(id) <= CUANTOS.base)], ['Clásicos', d.filter(id => num(id) > CUANTOS.base && num(id) <= CUANTOS.base + CUANTOS.clasicos)], ['De los noventa a hoy', d.filter(id => num(id) > CUANTOS.base + CUANTOS.clasicos)], ['Taxis y peseras (libreas de diseños de arriba; no se cuentan)', ids.filter(id => CATALOGO[id]?.taxi)], ['Trolebuses, autobuses y microbuses', v(['autobus', 'micro'])], ['Motos', v(['moto'])], ['Camiones de carga', v(['carga'])], ['Tráileres', v(['trailer'])]];
fs.writeFileSync(path.join(aqui, 'AUTOS_DE_REFERENCIA.md'), `# En qué vehículo real se inspira cada diseño

Son **${sinTaxi.length} diseños**, cada uno de un vehículo distinto (otra marca, otro modelo, otra generación u otra carrocería; cambiar de color no cuenta). Es sólo una nota de trabajo: las formas son propias, hechas con medidas y proporciones generales, y en el mapa no aparece ninguna marca, emblema ni nombre comercial.

Esta lista sale de los comentarios del código con \`node carros/referencias.mjs\`; no la edites a mano. «probable» marca los ${prob.length} casos en que no se pudo confirmar la versión, la carrocería o los años: ${prob.join(', ')}. Medidas y años son aproximados en todos.

${partes.map(([t, l]) => `## ${t} (${l.length})\n\n${tabla(l)}`).join('\n\n')}
`); console.log(sinTaxi.length, 'diseños;', prob.length, 'probables;', d.filter(esClasico).length, 'autos clásicos');
