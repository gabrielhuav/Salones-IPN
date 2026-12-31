// huella.mjs · Resume el contenido de la carpeta en un número. node carros/huella.mjs lo guarda en HUELLA.json; verificar.mjs lo compara, aquí y contra la copia del otro proyecto.
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
export function huella(carpeta) { const h = createHash('sha256'); for (const f of fs.readdirSync(carpeta).filter(f => f !== 'HUELLA.json' && !f.startsWith('.')).sort()) h.update(f + '\n' + fs.readFileSync(path.join(carpeta, f), 'utf8').replace(/\r\n/g, '\n')); return h.digest('hex').slice(0, 20); }
if (process.argv[1] === fileURLToPath(import.meta.url)) { const aqui = path.dirname(process.argv[1]), h = huella(aqui); fs.writeFileSync(path.join(aqui, 'HUELLA.json'), JSON.stringify({nota: 'Misma carpeta en Salones UAM y Salones IPN. Se actualiza con: node carros/huella.mjs', huella: h}, null, 1) + '\n'); console.log(h); }
