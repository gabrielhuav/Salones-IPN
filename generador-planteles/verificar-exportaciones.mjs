// Contrato compartido por el verificador del repositorio y el exportador sin navegador.
import assert from 'node:assert/strict';
import {inflateSync} from 'node:zlib';

/** PNG RGBA de 8 bits. Hay que deshacer los filtros antes de comparar los píxeles. */
function leerPng(bytes) {
  assert.deepEqual([...bytes.subarray(0, 8)], [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a], 'Firma PNG');
  assert.equal(bytes.toString('latin1', 12, 16), 'IHDR', 'Cabecera PNG');
  const ancho = bytes.readUInt32BE(16), alto = bytes.readUInt32BE(20);
  assert(ancho && alto, 'Dimensiones del PNG');
  assert.deepEqual([...bytes.subarray(24, 29)], [8, 6, 0, 0, 0], 'PNG RGBA de 8 bits sin entrelazar');
  const datos = [];
  for (let i = 8; i < bytes.length; ) {
    const largo = bytes.readUInt32BE(i), tipo = bytes.toString('latin1', i + 4, i + 8);
    assert(i + 12 + largo <= bytes.length, 'Bloque PNG truncado');
    if (tipo === 'IDAT') datos.push(bytes.subarray(i + 8, i + 8 + largo));
    if (tipo === 'IEND') break; // El bufferView del GLB puede tener relleno.
    i += 12 + largo;
  }
  const fila = ancho * 4, largo = (fila + 1) * alto;
  const crudo = inflateSync(Buffer.concat(datos), {maxOutputLength: largo});
  assert.equal(crudo.length, largo, 'Longitud de las filas del PNG');
  const px = Buffer.alloc(fila * alto);
  for (let y = 0; y < alto; y++) {
    const i = y * (fila + 1), inicio = y * fila, filtro = crudo[i];
    assert(filtro <= 4, 'Filtro PNG desconocido');
    px.set(crudo.subarray(i + 1, i + 1 + fila), inicio);
    if (!filtro) continue;
    for (let k = inicio; k < inicio + fila; k++) {
      const a = k >= inicio + 4 ? px[k - 4] : 0, b = y ? px[k - fila] : 0;
      if (filtro === 1) px[k] += a;
      else if (filtro === 2) px[k] += b;
      else if (filtro === 3) px[k] += (a + b) >> 1;
      else { // Paeth
        const c = y && k >= inicio + 4 ? px[k - fila - 4] : 0;
        const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
        px[k] += pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
      }
    }
  }
  return {ancho, alto, px};
}

// Un rótulo blanco con fondo transparente es válido. Una imagen totalmente
// transparente o de un solo color uniforme (incluido blanco opaco) no lo es.
function tieneContenido(px) {
  let visible = false;
  for (let i = 0; i < px.length; i += 4) {
    if (px[i + 3]) visible = true;
    if (visible && (px[i + 3] !== px[3] || px[i] !== px[0] || px[i + 1] !== px[1] || px[i + 2] !== px[2])) return true;
  }
  return false;
}

/** Inspecciona las imágenes reales del trozo BIN, incluidas las que no son la marca. */
export function leerGlb(bytes, nombre) {
  assert.equal(bytes.toString('latin1', 0, 4), 'glTF', 'Firma GLB');
  assert.equal(bytes.readUInt32LE(4), 2, 'glTF 2.0');
  assert.equal(bytes.readUInt32LE(8), bytes.length, 'Longitud declarada del GLB');
  const binario = 20 + bytes.readUInt32LE(12);
  assert.equal(bytes.toString('latin1', 16, 20), 'JSON');
  const json = JSON.parse(bytes.toString('utf8', 20, binario));
  assert.equal(bytes.toString('latin1', binario + 4, binario + 8), 'BIN\0', 'Trozo binario');
  const datos = bytes.subarray(binario + 8);
  assert.equal(datos.length, bytes.readUInt32LE(binario), 'Longitud del trozo binario');
  assert(json.buffers.length === 1 && !json.buffers[0].uri, 'Un solo búfer incrustado');
  for (const [i, img] of (json.images ?? []).entries()) {
    const etiqueta = `${nombre}: textura ${i}`;
    const vista = json.bufferViews[img.bufferView];
    assert(vista?.buffer === 0 && !img.uri && img.mimeType === 'image/png', `${etiqueta} sin PNG incrustado`);
    const inicio = vista.byteOffset ?? 0, fin = inicio + vista.byteLength;
    assert(inicio >= 0 && fin <= datos.length, `${etiqueta} fuera del GLB`);
    assert(tieneContenido(leerPng(datos.subarray(inicio, fin)).px), `${etiqueta} vacía o uniforme`);
  }
  for (const [i, t] of (json.textures ?? []).entries()) {
    assert(json.images?.[t.source], `${nombre}: textura ${i} sin imagen`);
  }
  const marcas = json.nodes.filter(n => n.name?.startsWith('Copyright_integrado_'));
  if (nombre.endsWith('_sin_marca.glb')) assert.equal(marcas.length, 0, `${nombre}: variante sin marca`);
  else assert(marcas.length >= 5, `${nombre}: faltan marcas integradas`);
  for (const n of marcas) {
    const m = json.meshes[n.mesh].primitives[0].material;
    const t = json.materials[m].pbrMetallicRoughness?.baseColorTexture;
    assert(json.textures?.[t?.index], `${nombre}: ${n.name} sin textura`);
  }
  return json;
}

/** Mismo encuadre y transparencia, con rótulo de esquina y marcas dentro del plano. */
export function verificarPlanos(slug, geo, conMarca, sinMarca) {
  const {ancho, alto} = geo;
  const a = leerPng(conMarca), b = leerPng(sinMarca);
  for (const png of [a, b]) {
    assert.equal(png.ancho, ancho, `${slug}: ancho del PNG`);
    assert.equal(png.alto, alto, `${slug}: alto del PNG`);
    assert(tieneContenido(png.px), `${slug}: plano vacío`);
    for (const p of [0, ancho - 1, ancho * (alto - 1), ancho * alto - 1]) {
      assert.equal(png.px[p * 4 + 3], 0, `${slug}: esquinas transparentes`);
    }
  }
  // La caja blanca de la esquina se pinta aparte, incluso si la textura de
  // las marcas integradas falla. Exigir tinta visible en ambas regiones.
  let esquina = 0, interior = 0;
  for (let i = 0; i < a.px.length; i += 4) {
    if (a.px[i + 3] < 128 || a.px[i] + a.px[i + 1] + a.px[i + 2] > 540) continue;
    const contraste = Math.abs(a.px[i] - b.px[i]) + Math.abs(a.px[i + 1] - b.px[i + 1])
      + Math.abs(a.px[i + 2] - b.px[i + 2]) + Math.abs(a.px[i + 3] - b.px[i + 3]);
    if (contraste <= 32) continue;
    if (i / 4 >= (alto - 50) * ancho && i / 4 % ancho >= ancho - 320) esquina++;
    else interior++;
  }
  assert(esquina >= 64, `${slug}: falta el rótulo de esquina en plano_2d.png`);
  assert(interior >= 64, `${slug}: faltan las marcas internas en plano_2d.png`);
}
