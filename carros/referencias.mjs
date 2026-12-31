// referencias.mjs · Escribe AUTOS_DE_REFERENCIA.md a partir de los comentarios del código: node carros/referencias.mjs
import fs from 'node:fs';
import path from 'node:path';
import {existsSync} from 'node:fs';
import {registerHooks} from 'node:module';
import {fileURLToPath, pathToFileURL} from 'node:url';
const aqui = path.dirname(fileURLToPath(import.meta.url)), tres = process.env.THREE_JS || ['../campus/vendor/three.module.min.js', '../campus-escom/vendor/three.module.js'].map(r => path.join(aqui, r)).find(existsSync);
registerHooks({resolve: (n, c, s) => n === 'three' ? {url: pathToFileURL(tres).href, format: 'module', shortCircuit: true} : s(n, c)});
const {todos, notaDe, datoDe, CATALOGO, VEHICULOS, CUANTOS, FOTOS, RETIRADOS} = await import('./muestrario.mjs'), {cobertura} = await import('./mas-vistos.mjs'), {esClasico} = await import('./catalogo-carros.js');
const ids = todos(), num = id => +id.slice(1), fila = id => { const [n, a] = notaDe(id); return `| ${id} | ${datoDe(id).nombre} | ${n} | ${a} |`; }, tabla = l => ['| Clave | Nombre en el código | Vehículo original en que se inspira | Años |', '|---|---|---|---|', ...l.map(fila)].join('\n'), d = ids.filter(id => /^d/.test(id)), v = c => Object.keys(VEHICULOS).filter(id => c.includes(VEHICULOS[id].clase)), sv = ids.filter(id => /^s/.test(id)), sinTaxi = [...d, ...sv.filter(id => !CATALOGO[id].variante), ...Object.keys(VEHICULOS)], prob = sinTaxi.filter(id => /probable/.test(notaDe(id)[1]));
const partes = [['Autos y camionetas que ya estaban', d.filter(id => num(id) <= CUANTOS.base)], ['Clásicos', d.filter(id => num(id) > CUANTOS.base && num(id) <= CUANTOS.hasta - CUANTOS.recientes)], ['De los noventa a hoy', d.filter(id => num(id) > CUANTOS.hasta - CUANTOS.recientes && num(id) <= CUANTOS.hasta)], ['Taxis y peseras (libreas de diseños de arriba; no se cuentan)', ids.filter(id => CATALOGO[id]?.taxi)], ['Patrullas, ambulancias, Protección Civil, auxilio vial y electricidad', sv.filter(id => !CATALOGO[id].variante)], ['Los mismos cuerpos con los colores de otra corporación (no se cuentan)', sv.filter(id => CATALOGO[id].variante)], ['Trolebuses, autobuses y microbuses', v(['autobus', 'micro'])], ['Motos', v(['moto'])], ['Camiones de carga', v(['carga'])], ['Tráileres', v(['trailer'])]];
const foto = f => `[foto](https://commons.wikimedia.org/wiki/File:${encodeURI(f).replace(/\(/g, '%28').replace(/\)/g, '%29').replace(/'/g, '%27')})`, conFoto = d.filter(id => FOTOS.has(id)), lista = cobertura(), hechos = lista.filter(r => r.modelos.every(m => m.disenos.length)).length;
fs.writeFileSync(path.join(aqui, 'AUTOS_DE_REFERENCIA.md'), `# En qué vehículo real se inspira cada diseño

Son **${sinTaxi.length} diseños**, cada uno de un vehículo distinto (otra marca, otro modelo, otra generación u otra carrocería; cambiar de color no cuenta). Es sólo una nota de trabajo: las formas son propias, hechas con medidas y proporciones generales, y en el mapa no aparece ninguna marca, emblema ni nombre comercial.

Esta lista sale de los comentarios del código con \`node carros/referencias.mjs\`; no la edites a mano. «probable» marca los ${prob.length} casos en que no se pudo confirmar la versión, la carrocería o los años: ${prob.join(', ')}. Medidas y años son aproximados en todos.

## Dibujados viendo fotos reales (${conFoto.length})

Las fotos sólo se miraron para sacar rasgos (silueta, faros, parrilla, calaveras): no se calcaron ni están en el proyecto.

| Clave | Nombre en el código | Vehículo original en que se inspira | Años | Fotos consultadas |
|---|---|---|---|---|
${conFoto.map(id => `${fila(id)} ${FOTOS.get(id).map(foto).join(', ')} |`).join('\n')}

${partes.map(([t, l]) => `## ${t} (${l.length})\n\n${tabla(l)}`).join('\n\n')}

## Los más vistos en México: qué diseño cubre cada lugar (${hechos} de ${lista.length})

Listas de Gabriel del 30 de diciembre de 2026 (lugares 1 a 400; el 100 no venía). El orden manda en el tráfico. «falta» se dibuja en una fase siguiente.

| Lugar | Modelo y diseños |
|---|---|
${lista.map(r => `| ${r.lugar} | ${r.modelos.map(m => `${m.nombre}: ${m.disenos.join(', ') || '**falta**'}`).join('; ')} |`).join('\n')}

## Clásicos que se quitaron por parecerse a otro (${RETIRADOS.length})

Se midió la silueta, el frente y la cola; de cada par casi igual se quedó uno. Su clave no se vuelve a usar y el dibujo sigue en el historial de git. Se conservaron, aunque se parecen, los de las listas y algunos muy de aquí (Magnum, Ramcharger, Javelin de VAM, A10 y Sunny).

| Clave | Qué era y a cuál se parecía |
|---|---|
${RETIRADOS.map(r => `| ${r[0]} | ${r[1]} |`).join('\n')}
`); console.log(sinTaxi.length, 'diseños;', prob.length, 'probables;', d.filter(esClasico).length, 'autos clásicos');
