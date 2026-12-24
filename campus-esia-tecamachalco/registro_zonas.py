#!/usr/bin/env python3
"""Escribe REVISION_50_ZONAS_2026-12-24.md y zonas-50.svg desde zonas-50.json y arquitectura.json. Uso: python3 campus-esia-tecamachalco/registro_zonas.py"""
import json, pathlib
AQUI = pathlib.Path(__file__).resolve().parent
J = lambda n: json.loads((AQUI / n).read_text('utf8'))
Z, A, C, M = J('zonas-50.json'), J('arquitectura.json'), J('correspondencia.json'), J('maqueta.json')
PZ = {p['id']: p for p in A['piezas']}; ED = {e['id']: e for e in C['edificios']}
# id: (qué hay, qué se hizo, claves de fuente, qué falta)
B = {
    'gobierno': ('Edificio de Gobierno', 'nivel alto de piedra sobre pilotis, planta baja acristalada, mural y dos cubos de azotea', 'OSM, IPN, .135', 'largo del muro ciego norte y lugar del mural'),
    'edificio-1': ('Edificio 1', 'cuatro niveles con cinta de ventanas, antepechos y testeros ciegos con remate rojo', 'OSM, IPN, 1974', 'uso actual de la planta baja, que en 1974 se ve libre en una de las barras'),
    'edificio-2': ('Edificio 2', 'cuatro niveles con cinta de ventanas, antepechos y testeros ciegos con remate rojo', 'OSM, IPN, .135', 'puertas y escaleras'),
    'edificio-3': ('Edificio 3 y Biblioteca', 'volumen ciego sobre pilotis y cubierta de ocho franjas', 'OSM, IPN', 'perfil real de la cubierta y muro entre aulas y biblioteca'),
    'cafeteria': ('Cafetería', 'hojas plegadas color coral que bajan en seis puntas, con dos niveles acristalados', 'OSM, IPN', 'alturas de las hojas'),
    'laboratorios': ('Laboratorios', 'dos niveles con bandas de ventana', 'OSM, IPN', 'fachadas sur y oriente'),
    'gimnasio': ('Gimnasio', 'volumen de 4.6 m de alto', 'OSM', 'fachada y altura'),
    'ute': ('Unidad de Tecnología Educativa', 'un nivel ligero', 'Microsoft, IPN', 'fachada y niveles'),
    'anexo-norte': ('Anexo sin rótulo', 'un nivel ligero con cubierta clara', 'OSM, IPN', 'uso y fachada'),
    'aulas-pf': ('Aulas PF', 'un nivel ligero con testeros ciegos', 'OSM, IPN', 'fachada'),
    'cae': ('Centro de Apoyo a Estudiantes', 'un nivel ligero', 'OSM, IPN', 'fachada'),
    'salon-pf-1': ('Salón PF 1', 'aula ligera', 'OSM', 'fachada'), 'salon-pf-2': ('Salón PF 2', 'aula ligera', 'OSM', 'fachada'), 'salon-pf-3': ('Salón PF 3', 'aula ligera', 'OSM', 'fachada'),
    'caseta-norte': ('Caseta del acceso norte', 'volumen de un nivel', 'Google OB', 'uso'), 'caseta-sur': ('Construcción menor', 'volumen de un nivel', 'Microsoft', 'uso'),
    'explanada': ('Explanada', 'adoquín oscuro con su contorno', 'IPN, .135', ''), 'marca-explanada': ('Cuadro verde', 'cuadro con borde blanco y centro claro', 'IPN, .135', ''), 'raya-explanada': ('', 'raya azul', '.135', ''),
    'pabellon': ('Pabellón piramidal', 'bastidor, base y láminas', '.135', 'medidas y punto exacto'),
    'paso-oriente': ('Paso a cubierto oriente', 'losa con remate rojo y dos hileras de columnas', 'Google OB, .135', ''), 'portico-explanada': ('Puerta de la explanada', 'pórtico y vano en la barda', 'Google OB, IPN', 'herrería'),
    'paso-sur': ('Paso a cubierto sur', 'losa con remate rojo y columnas de color', 'IPN, .135', ''), 'paso-principal': ('Acceso principal', 'paso a cubierto y vano en la barda', 'OSM, IPN', 'extensión real de la cubierta'),
    'macetas-explanada': ('Macetas', 'diez macetas con topiario', '.135', 'conteo'), 'faroles-explanada': ('Faroles', 'faroles rojos dobles', '.135', 'conteo y lugar'), 'antena': ('Torre de antena', 'celosía roja y blanca en la azotea', '.135', 'altura'),
    'pasarela-1-2': ('Pasarela entre edificios 1 y 2', 'tablero elevado, barandal y cubierta', '1974, IPN', 'altura y desnivel del terreno'), 'escalinata-bauhaus': ('Escalinata de color', 'diez peldaños con retícula', 'IPN', 'confirmar su lugar'), 'mural-bauhaus': ('Mural de retícula', 'tablero de color', 'IPN', 'confirmar su lugar'),
    'jardin-entre-1-y-2': ('Arboleda entre edificios 1 y 2', 'área verde', 'IPN', ''), 'jardin-norte': ('Jardín norte', 'césped con su contorno', 'IPN', ''), 'jardin-edificio-3': ('Jardín del Edificio 3', 'césped entre edificios', 'IPN', ''),
    'sendero-a': ('Senderos curvos', 'dos senderos que se cruzan', 'IPN', ''), 'sendero-b': ('', '', 'IPN', ''), 'foro-jardin': ('Foro circular', 'círculo claro con gradas bajas', 'IPN', 'número de gradas'), 'espejo-jardin': ('Superficie turquesa', 'espejo de color', 'IPN', 'confirmar si es agua'),
    'seto-j1': ('Setos', 'setos verde amarillento', 'IPN', ''), 'seto-j2': ('', '', 'IPN', ''), 'escultura-jardin': ('Escultura metálica', 'pieza esquemática', 'IPN', 'forma'),
    'arriate-n1': ('Arriate circular', 'seto circular', 'IPN', ''), 'arriate-n2': ('Arriate', 'seto circular', 'IPN', ''), 'andador-canchas': ('Andador', 'franja pavimentada', 'IPN', ''), 'patio-cafeteria': ('Patio de la cafetería', 'pavimento claro', 'IPN', ''), 'seto-cafeteria': ('', 'seto de borde', 'aproximado', ''),
    'multicancha': ('Multicancha', 'fondo azul, margen terracota, dos canchas de básquetbol y porterías', 'OSM, IPN', 'trazo exacto de las líneas'), 'contenedor': ('Contenedor blanco', 'volumen de 6 m', 'IPN', 'punto exacto'),
    'estacionamiento-poniente': ('Estacionamiento poniente', 'pavimento', 'OSM, IPN', ''), 'estacionamiento-sur': ('Estacionamiento sur', 'pavimento', 'OSM, IPN', ''), 'estacionamiento-norte': ('Estacionamiento norte', 'pavimento', 'OSM, IPN', ''),
    'isleta-o1': ('Isleta arbolada', 'isleta verde', 'IPN', ''), 'isleta-n1': ('Isleta central', 'isleta', 'OSM', 'borde'), 'cajones-poniente': ('', 'cajones y autos decorativos', 'IPN', 'conteo de cajones'), 'cajones-sur': ('', 'cajones y autos decorativos', 'IPN', 'conteo de cajones'), 'cajones-norte': ('', 'cajones y autos decorativos', 'IPN', 'conteo de cajones'),
}
falta = [k for z in Z['zonas'] for k in z['edificios'] + z['piezas'] if k not in B]
assert not falta, falta
unir = lambda xs: '; '.join(dict.fromkeys(x for x in xs if x))
filas = []
for z in Z['zonas']:
    f = [B[k] for k in z['edificios'] + z['piezas']]
    hay, hizo, fu, pend = unir(x[0] for x in f), unir(x[1] for x in f), ', '.join(dict.fromkeys(s for x in f for s in x[2].split(', '))), unir(x[3] for x in f)
    if z['arboles']: hay = unir([hay, f"arbolado ({z['arboles']} copa{'s' if z['arboles'] > 1 else ''})"]); hizo = unir([hizo, 'copas con altura medida']); fu = ', '.join(filter(None, [fu, 'Meta/WRI']))
    if not hay: hay, hizo, fu, pend = 'Franja verde junto a la barda', 'suelo y barda sobre el lindero de OSM', 'OSM', 'cobertura del suelo y tipo de barda'
    filas.append((z, hay, hizo, fu, pend or 'sin pendientes propios'))
cert = {}
for p in A['piezas']: cert.setdefault(p['certeza'], []).append(p['id'])
L = ['# ESIA Tecamachalco · revisión por 50 zonas · 24 de diciembre de 2026', '',
     f"El predio de OpenStreetMap ({Z['areaPredio']:,} m²) se dividió en 50 celdas contiguas de {min(z['area'] for z in Z['zonas'])} a {max(z['area'] for z in Z['zonas'])} m². Ninguna sale del predio y juntas lo cubren completo. Se numeran de norte a sur y, dentro de cada franja, de poniente a oriente. Sus polígonos están en [zonas-50.json](zonas-50.json).".replace(',', ' ', 1), '',
     '![Mapa de las 50 zonas](zonas-50.svg)', '', '## Claves de fuente', '',
     '- **OSM:** OpenStreetMap. **Google OB** y **Microsoft:** huellas abiertas vía Overture Maps.', '- **IPN:** plano, directorio y fotografías publicados por la escuela. **1974:** su fotografía de archivo.', '- **.135:** fotografías de la explanada en .135 Mag (2020).', '- **Meta/WRI:** altura de dosel de 1 m. Cada copa marca arbolado real; el tronco individual es una estimación.', '',
     '## Certeza de las piezas', '', '| Certeza | Piezas |', '| --- | --- |'] + [f"| {k} | {', '.join(v)} |" for k, v in cert.items()] + ['',
     '`huella`: dato vectorial. `plano`: medido sobre el plano oficial. `foto`: se ve en una foto y su posición es aproximada. `aproximado`: su lugar o su forma son una inferencia. `decorativo`: autos y personas.', '',
     '## Registro', '', '| Zona | Qué hay | Qué se hizo | Fuente | Qué falta |', '| --- | --- | --- | --- | --- |']
L += [f"| {z['zona']} | {h[0].upper() + h[1:]} | {q[0].upper() + q[1:]} | {f} | {p[0].upper() + p[1:]} |" for z, h, q, f, p in filas]
L += ['', '## Pendientes que abarcan todo el plantel', '', '- **Desniveles.** La maqueta es plana, como las demás. La escuela está en una ladera y tiene un nivel de canchas más bajo que el primer piso de Laboratorios.',
      '- **Imagen aérea.** No se consultó Esri World Imagery: la red de esta sesión no lo permite. Con ella se contrastarían techos, isletas y estacionamientos.', '- **Visita.** Faltan alturas, puertas, escaleras, rampas, herrería y el tipo de barda.', '']
(AQUI / 'REVISION_50_ZONAS_2026-12-24.md').write_text('\n'.join(L), 'utf8')
# figura
P = M['unidad']['plano']; s = 4; X = lambda x: (x - P['xMin']) * s; Y = lambda z: (z - P['zMin']) * s
pol = lambda q, e: f'<polygon points="{" ".join(f"{X(a):.0f},{Y(b):.0f}" for a, b in q)}" {e}/>'
S = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {(P["xMax"] - P["xMin"]) * s} {(P["zMax"] - P["zMin"]) * s}" font-family="Segoe UI,Arial,sans-serif"><rect width="100%" height="100%" fill="#fbfaf6"/>']
S += [pol(z['poligono'], f'fill="{["#e3ead6", "#d3e0c0", "#ebe4d3", "#dfe7e6"][i % 4]}" stroke="#7d7568" stroke-width="1.5"') for i, z in enumerate(Z['zonas'])]
S += [pol(q['exterior'], f'fill="{"#741d3c" if e["identificado"] else "#9a938a"}" fill-opacity=".62" stroke="#4d1228"') for e in M['edificios'] for q in e['poligonos']]
S += [f'<text x="{X(z["centro"][0]):.0f}" y="{Y(z["centro"][1]):.0f}" text-anchor="middle" dominant-baseline="central" font-size="26" font-weight="700" fill="#1d1d1b" stroke="#fff" stroke-width="5" paint-order="stroke">{int(z["zona"][1:])}</text>' for z in Z['zonas']]
S += [f'<text x="{(P["xMax"] - P["xMin"]) * s - 12}" y="{(P["zMax"] - P["zMin"]) * s - 14}" text-anchor="end" font-size="20" fill="#741d3c">copyright @gabrielhuav · datos © colaboradores de OpenStreetMap</text></svg>']
(AQUI / 'zonas-50.svg').write_text(''.join(S) + '\n', 'utf8')
print(len(filas), 'zonas;', sum(not (z['edificios'] or z['piezas'] or z['arboles']) for z in Z['zonas']), 'sin elementos')
