#!/usr/bin/env python3
"""Escribe REVISION_50_ZONAS_2026-12-24.md y zonas-50.svg. Las observaciones son de quien revisó cada zona; las medidas salen de zonas.json y satelite.json.
    python3 campus-upiiz/registro_zonas.py
"""
import json, pathlib
AQUI = pathlib.Path(__file__).resolve().parent
J = lambda n: json.loads((AQUI / n).read_text('utf8'))
Z, S, M = J('zonas.json'), J('satelite.json'), J('maqueta.json')

# zona: (qué hay, qué se ve en Sentinel-2, qué se hizo, qué falta)
VEG, VEGH = 'Matorral o pastizal.', 'Verde en septiembre y café en abril, en toda la zona.'
SUELO = 'Suelo según la imagen.'
R = {
    'Z01': (f'{VEG} Extremo noroeste.', VEGH, SUELO, 'Tipo de cerca en el lindero.'),
    'Z02': (f'{VEG} Punta poniente.', VEGH, SUELO, 'Tipo de cerca en el lindero.'),
    'Z03': ('Paso de matorral a suelo descubierto.', 'Mitad poniente verde en septiembre; mitad oriente clara en las dos fechas.', 'Límite entre ambos suelos trazado con la imagen.', 'Uso del claro.'),
    'Z04': (f'{VEG}', 'Verde en septiembre, con el claro de las canchas en el borde sur.', SUELO, 'Comprobar en visita.'),
    'Z05': ('Terreno claro y orilla de la cancha de básquetbol.', 'Claro en las dos fechas.', 'Suelo claro en lugar del verde genérico del generador.', 'Si es terreno nivelado o una cancha sin trazar.'),
    'Z06': ('Salida poniente del circuito vehicular.', 'Claro al norte. La calle, de 5 m, no se distingue.', 'Calle y vano en la barda sobre el trazo de OSM; suelo claro.', 'Si hay puerta y si se usa.'),
    'Z07': ('Claro rodeado de matorral, al norte de las canchas.', 'Mancha clara al oriente en las dos fechas.', 'Suelo claro con su contorno.', 'Uso del claro.'),
    'Z08': ('Mitad poniente de Gobierno y circuito vehicular.', 'Techo rojo dentro de la huella.', 'Edificio de dos niveles con el tono observado.', 'Fachada, puertas y altura.'),
    'Z09': ('Mitad oriente de Gobierno.', 'Techo rojo, salvo la punta sur, que se ve oscura.', 'Edificio de dos niveles. La punta sur conserva el mismo techo.', 'Qué cubre la punta sur; lugar del auditorio y de la biblioteca.'),
    'Z10': ('Canchas de futbol y de básquetbol.', 'La de básquetbol es muy clara y la de futbol, verde oscura en las dos fechas.', 'Corregido: piso claro en básquetbol, que salía azul, y césped oscuro en futbol.', 'Canchas de voleibol y frontón que menciona un tercero.'),
    'Z11': ('Orilla de la cancha de futbol, circuito y terreno.', 'Franja oscura al oriente de la calle.', 'Mancha de matorral y suelo.', 'Alumbrado de la cancha, que OSM registra sin ubicar.'),
    'Z12': ('Terreno al sur de Gobierno.', 'Suelo café uniforme; la punta de Gobierno no es roja.', SUELO, 'Andadores que OSM no tenga.'),
    'Z13': ('Terreno entre Gobierno y Aulas 2, con el circuito al centro.', 'Verde al norte de la calle y claro al sur.', 'Claro entre los dos edificios.', 'Uso del claro.'),
    'Z14': (f'{VEG} Junto a la vía del tren.', VEGH, SUELO, 'Tipo de cerca en el lindero.'),
    'Z15': ('Mitad norte de Aulas 2 y circuito.', 'Techo rojo alargado sobre la huella.', 'Edificio de tres niveles con el tono observado.', 'Fachada norte.'),
    'Z16': ('Cabeceras poniente de Aulas 1 y 2 y andador.', 'Los techos rojos terminan donde termina la huella.', 'Andadores de OSM y cabeceras redondeadas de las huellas.', 'Escaleras y rampas.'),
    'Z17': ('Patio entre Aulas 1 y 2.', 'Franja oscura entre dos techos rojos.', 'Patio con el andador de OSM.', 'Jardineras y paso a cubierto, si existen.'),
    'Z18': ('Aulas 1, andador sur y dos construcciones menores.', 'Techo rojo sobre la huella. Las construcciones menores no se distinguen.', 'Edificio de tres niveles; las dos menores, sin nombre y con tono neutro.', 'Confirmar que las dos construcciones existen y su uso.'),
    'Z19': ('Matorral, circuito y cruce de andadores.', 'Verde al norte de la calle; rojizo junto a los andadores.', 'Calle y andadores de OSM.', 'Material de los andadores.'),
    'Z20': (f'{VEG} Junto a la vía del tren.', VEGH, SUELO, 'Tipo de cerca en el lindero.'),
    'Z21': ('Curva del circuito y una construcción de 10 m².', 'Verde al norte. Franja rojiza sobre el andador. La construcción no se distingue.', 'Curva y andador de OSM; construcción sin nombre.', 'Confirmar la construcción y el material del andador.'),
    'Z22': ('Mitad poniente de la explanada central.', 'Superficie clara y despejada; la parte norte es más oscura.', 'Agregada: la explanada no está en OSM.', 'Si es tierra, grava o pavimento.'),
    'Z23': ('Mitad oriente de la explanada y orilla de Ligeros I.', 'Clara hasta el andador y oscura después.', 'Agregada con borde en los andadores.', 'Si es tierra, grava o pavimento.'),
    'Z24': ('Acceso peatonal y construcción de 99 m².', 'Zona gris clara, como pavimento. La construcción no se separa del piso.', 'Vano de 3.5 m donde el andador cruza el lindero. Se quitó la bahía exterior, que el generador llenaba de casetas.', 'Puerta, caseta y uso de la construcción.'),
    'Z25': ('Andador junto a Pesados I.', 'Suelo gris y arranque del techo blanco.', 'Andador de OSM y nave.', 'Fachada poniente de la nave.'),
    'Z26': ('Circuito norte y poniente de la cafetería.', 'El tercio poniente de la huella es oscuro, no rojo.', 'Edificio de un nivel sobre toda la huella de OSM.', 'Si el tercio poniente es terraza u otro techo.'),
    'Z27': ('Oriente de la cafetería y construcción de 18 m².', 'Techo rojo en la parte oriente. La construcción no se distingue.', 'Edificio de un nivel; construcción sin nombre.', 'Uso de la construcción.'),
    'Z28': ('Curva nororiente del circuito y fin del andador.', 'Verde fuera de la curva y claro dentro.', 'Suelo claro dentro de la curva.', 'A dónde lleva el andador.'),
    'Z29': ('Laboratorios Ligeros I y patio entre los dos edificios.', 'Techo terracota oscuro. En el patio, una superficie blanca tan brillante como los techos de Pesados.', 'Edificio de dos niveles. Agregada la superficie blanca, al ras.', 'Si la superficie blanca es una cubierta.'),
    'Z30': ('Laboratorios Ligeros II y construcción de 45 m².', 'Techo terracota oscuro. La construcción no se distingue.', 'Edificio de dos niveles; construcción sin nombre.', 'Fachada y uso de la construcción.'),
    'Z31': ('Terreno entre Ligeros II y el circuito.', 'Claro en abril y gris en septiembre.', 'Suelo claro con su contorno.', 'Uso del terreno.'),
    'Z32': (f'{VEG} Lindero norte.', VEGH, SUELO, 'Tipo de cerca en el lindero.'),
    'Z33': (f'{VEG}', VEGH, SUELO, 'Comprobar en visita.'),
    'Z34': ('Matorral y orilla de una construcción de 130 m².', 'La construcción se ve como un punto claro.', 'Construcción sin nombre, con suelo descubierto alrededor.', 'Uso; puede no ser de la unidad.'),
    'Z35': ('Grupo de tres construcciones aisladas.', 'La poniente se ve clara; las otras dos no se separan de ella.', 'Tres volúmenes sin nombre, de un nivel.', 'Uso; pueden no ser de la unidad.'),
    'Z36': (f'{VEG}', 'Verde en septiembre, con un claro que entra por el norte.', 'Claro en la esquina norte.', 'Uso del claro.'),
    'Z37': ('Punta oriente del predio.', 'Verde en septiembre, con suelo claro en la punta norte.', 'Claro en la punta norte.', 'Tipo de cerca en el lindero.'),
    'Z38': ('Laboratorios Pesados I y paso entre naves.', 'Techo blanco sobre la huella en las dos fechas.', 'Nave de techo claro; construcción menor entre naves, sin nombre.', 'Altura de la nave y laboratorios que contiene.'),
    'Z39': ('Laboratorios Pesados II.', 'Techo blanco cargado al oriente; el tercio poniente es menos brillante.', 'Nave de techo claro sobre toda la huella de OSM.', 'Si el tercio poniente tiene otro techo o es un patio.'),
    'Z40': ('Circuito oriente y matorral.', 'Claro junto a la calle y verde después.', 'Calle de OSM y límite del matorral.', 'Comprobar en visita.'),
    'Z41': ('Calle de servicio al sur de Pesados y construcción de 23 m².', 'Suelo claro a los lados de la calle. La construcción no se distingue.', 'Calle de OSM, suelo claro y construcción sin nombre.', 'Uso de la construcción.'),
    'Z42': ('Norte del estacionamiento.', 'Superficie gris rojiza uniforme, como asfalto.', 'Estacionamiento de OSM con cajones supuestos.', 'Número y orden de los cajones.'),
    'Z43': ('Brazo sur del estacionamiento y calle de salida.', 'La misma superficie gris rojiza.', 'Estacionamiento de OSM con cajones supuestos.', 'Uso de la isleta central.'),
    'Z44': (f'{VEG}', VEGH, SUELO, 'Comprobar en visita.'),
    'Z45': (f'{VEG}', VEGH, SUELO, 'Comprobar en visita.'),
    'Z46': (f'{VEG} Lindero suroriente.', VEGH, SUELO, 'Tipo de cerca en el lindero.'),
    'Z47': ('Borde del estacionamiento y matorral.', 'Límite diagonal claro entre asfalto y vegetación.', 'Coincide con el polígono de OSM.', 'Comprobar en visita.'),
    'Z48': (f'{VEG} Lindero oriente.', 'Verde en septiembre, café en abril.', SUELO, 'Tipo de cerca en el lindero.'),
    'Z49': ('Punta oriente del estacionamiento.', 'Suelo muy claro junto al estacionamiento.', 'Suelo claro con su contorno.', 'Si es una ampliación del estacionamiento.'),
    'Z50': ('Acceso vehicular y punta sur del predio.', 'Verde ralo y suelo café.', 'Vano en la barda sobre la puerta de OSM. La caseta y la pluma son supuestas.', 'Puerta, caseta y letrero reales.'),
}
assert len(Z['zonas']) == 50 and set(R) == {z['id'] for z in Z['zonas']}

def dentro(p, a):
    r = False
    for (ax, az), (bx, bz) in zip(a, a[1:] + a[:1]):
        if (az > p[1]) != (bz > p[1]) and p[0] < (bx - ax) * (p[1] - az) / (bz - az) + ax: r = not r
    return r

def medidas(z):
    n, h = {'V': 0, 'C': 0, 'O': 0}, []
    for j, f in enumerate(S['filas']):
        for i, k in enumerate(f):
            p = (S['xMin'] + (i + .5) * S['celda'], S['zMin'] + (j + .5) * S['celda'])
            if any(dentro(p, a) for a in z['poligonos']): n[k] += 1; h.append(S['cotas'][j][i])
    return round(100 * n['V'] / sum(n.values())), min(h), max(h)

ed = M['edificios']; r = S['relievePredio']; areas = [z['superficie'] for z in Z['zonas']]; mil = lambda v: f'{v:,.0f}'.replace(',', ' ')
L = ['# UPIIZ · revisión por 50 zonas · 24 de diciembre de 2026', '',
     f"El predio de OpenStreetMap ({mil(Z['superficiePredio'])} m²) se dividió en 50 zonas de {mil(min(areas))} m². Todas son de una pieza, ninguna sale del predio y juntas lo cubren completo. Sus límites están en [zonas.json](zonas.json).", '',
     '![Mapa de las 50 zonas](zonas-50.svg)', '', '## Alcance', '',
     '**Ninguna zona se revisó contra imagen aérea de alta resolución.** La red de esta sesión no permite Esri World Imagery. Cada zona se comparó, una por una, con dos imágenes de Copernicus Sentinel-2: 28 de septiembre (húmeda) y 26 de abril (seca) de 2026. A 10 m por píxel se distinguen techos grandes, canchas, suelo y vegetación. No se distinguen calles angostas, casetas, bancas, puertas ni fachadas.', '',
     f"- **Techos.** Los ocho edificios con nombre aparecen en su lugar. Las {sum(not e['identificado'] for e in ed)} construcciones menores vienen de detección automática y casi ninguna se puede confirmar.",
     '- **Arbolado.** El mapa de dosel de 1 m de Meta y WRI no muestra árboles de 3 m o más en el predio. No se dibuja ninguno.',
     f"- **Relieve.** El predio va de unos {mil(r['minima'])} a {mil(r['maxima'])} m de altitud en Copernicus DEM (30 m por píxel, incluye edificios). La maqueta es plana, como las demás.", '',
     '## Correcciones que salieron de la revisión', '',
     '- **Suelo:** el verde uniforme del generador se cambió por matorral, suelo oscuro y suelo claro según la imagen.', '- **Explanada central y patio blanco:** agregados; OSM no los tiene.', '- **Canchas:** piso claro en básquetbol y césped oscuro en futbol.',
     '- **Acceso peatonal:** se quitaron dos casetas y plumas que el generador ponía en la bahía exterior.', '- **Árboles:** sin arbolado ilustrativo.', '',
     '## Registro', '', 'La columna «Verde» es la parte de la zona con vegetación viva en septiembre. «Altitud» es el intervalo en metros.', '',
     '| Zona | Qué hay | Qué se ve en Sentinel-2 | Qué se hizo | Verde | Altitud | Qué falta |', '| --- | --- | --- | --- | ---: | --- | --- |']
for z in Z['zonas']:
    v, a, b = medidas(z); q = R[z['id']]; L.append(f"| {z['id']} | {q[0]} | {q[1]} | {q[2]} | {v} % | {a}–{b} | {q[3]} |")
L += ['', '## Pendientes de todo el plantel', '', '- Contrastar las 50 zonas con imagen aérea de alta resolución.', '- Consultar el croquis oficial y las fotografías del IPN para fachadas y nombres.', '- Visita: alturas, puertas, escaleras, rampas, barda y desniveles.', '']
(AQUI / 'REVISION_50_ZONAS_2026-12-24.md').write_text('\n'.join(L), 'utf8')

P = M['unidad']['plano']; s = 2; X = lambda x: (x - P['xMin']) * s; Y = lambda z: (z - P['zMin']) * s
pol = lambda q, e: f'<polygon points="{" ".join(f"{X(a):.0f},{Y(b):.0f}" for a, b in q)}" {e}/>'
w, h = (P['xMax'] - P['xMin']) * s, (P['zMax'] - P['zMin']) * s
G = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" font-family="Segoe UI,Arial,sans-serif"><rect width="100%" height="100%" fill="#fbfaf6"/>']
G += [pol(a, f'fill="{["#e3ead6", "#ebe4d3", "#d3e0c0", "#dfe7e6"][i % 4]}" stroke="#7d7568" stroke-width="1.5"') for i, z in enumerate(Z['zonas']) for a in z['poligonos']]
G += [pol(q['exterior'], f'fill="{"#741d3c" if e["identificado"] else "#9a938a"}" fill-opacity=".62" stroke="#4d1228"') for e in ed for q in e['poligonos']]
G += [f'<text x="{X(z["centro"][0]):.0f}" y="{Y(z["centro"][1]):.0f}" text-anchor="middle" dominant-baseline="central" font-size="24" font-weight="700" fill="#1d1d1b" stroke="#fff" stroke-width="5" paint-order="stroke">{int(z["id"][1:])}</text>' for z in Z['zonas']]
G += [f'<text x="{w - 12}" y="26" text-anchor="end" font-size="20" fill="#741d3c">copyright @gabrielhuav · datos © colaboradores de OpenStreetMap</text></svg>']
(AQUI / 'zonas-50.svg').write_text(''.join(G) + '\n', 'utf8')
print('50 zonas registradas')
