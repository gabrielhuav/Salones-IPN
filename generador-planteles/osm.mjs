// Consultas a Overpass con reintentos y espejos. Los datos de OpenStreetMap se distribuyen bajo ODbL 1.0.
const SERVIDORES = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.private.coffee/api/interpreter',
  'https://maps.mail.ru/osm/tools/overpass/api/interpreter',
];

const esperar = ms => new Promise(listo => setTimeout(listo, ms));

export async function consultarOverpass(consulta, {intentos = 6} = {}) {
  let ultimoError;
  for (let i = 0; i < intentos; i++) {
    const servidor = SERVIDORES[i % SERVIDORES.length];
    try {
      const respuesta = await fetch(servidor, {
        method: 'POST',
        headers: {'Content-Type': 'application/x-www-form-urlencoded', 'User-Agent': 'SalonesIPN-generador/0.1'},
        body: new URLSearchParams({data: consulta}),
        signal: AbortSignal.timeout(150_000),
      });
      const texto = await respuesta.text();
      if (!respuesta.ok || !texto.trimStart().startsWith('{')) throw new Error(`${servidor}: HTTP ${respuesta.status} ${texto.slice(0, 80)}`);
      const datos = JSON.parse(texto);
      if (datos.remark && /runtime error/i.test(datos.remark)) throw new Error(`${servidor}: ${datos.remark}`);
      return datos;
    } catch (error) {
      ultimoError = error;
      await esperar(4000 * (i + 1));
    }
  }
  throw ultimoError;
}
