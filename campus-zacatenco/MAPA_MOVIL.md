# Zacatenco · Plano general · mapa móvil

La app muestra Zacatenco · Plano general en las vistas Mapa, 2D y 3D, con [rutas a pie entre los 49 destinos](RUTAS.md). El plano y el modelo se generan con [generador-planteles](../generador-planteles/README.md) y conservan los identificadores del [croquis web](index.html).

## Fuentes y precisión

- **Geometría.** Huellas, superficies, caminos y árboles de OpenStreetMap, extracto con base del 2026-12-27. Datos bajo ODbL 1.0, © colaboradores de OpenStreetMap. [Extracto](osm.json) · [Licencia](https://www.openstreetmap.org/copyright).
- **Identificación.** Diagnóstico de infraestructura del IPN, pp. 9 y 10, directorio institucional y mapas de las ocho escuelas. Las ubicaciones aproximadas se señalan con ≈. Ver [fuentes y límites](FUENTES.md).
- **Imagen aérea.** Esri World Imagery (Esri, Vantor, Earthstar Geographics, GIS User Community), z17, consulta del 2026-12-27. Se estiman 1883 árboles, las manchas de pasto y pavimento y el tono de 128 azoteas. Son estimaciones. La imagen no se guarda. [Datos derivados](referencia-aerea.json).
- **Alturas.** Entrepiso estimado de 3.4 m, el mismo que ESCOM. Cada construcción indica de dónde sale su número de niveles.
- **Georreferencia.** Proyección local equirectangular con origen en 19.5019038, -99.1402073. El plano y el GLB comparten el mismo encuadre. El contraste aéreo permite estimar acabados y vegetación. La precisión de las huellas depende de la cartografía de origen y falta comprobarla en campo.
- **Cerramiento.** 170 tramos de reja con murete. [Trazos, vanos y límites de la estimación](../campus-zacatenco/FUENTES.md).
- **Puertas.** 106 accesos con reja abierta, 43 casetas y 149 vigilantes ilustrativos; 18 accesos tienen fuente y el resto es aproximado. [Criterio](../generador-planteles/README.md#rejas-puertas-y-vigilancia).
- **Transporte.** Trolebús Línea 8 y Metro Politécnico. [Fuentes y límites](../campus-zacatenco/TROLEBUS.md).
- **Predio.** Unidad Profesional Adolfo López Mateos, según el contorno de OpenStreetMap. Incluye la Zona Escolar, el área central, las instalaciones deportivas y culturales y el sector de ESCOM.

[Revisión por zonas y pendientes de campo](../generador-planteles/REVISION_50_ZONAS_2026-12-27.md)

## Archivos

| Archivo | Contenido |
| --- | --- |
| [maqueta.json](maqueta.json) | Predio, construcciones, superficies y caminos en metros locales (x al este, z al sur). |
| [correspondencia.json](correspondencia.json) | Qué huella de OSM corresponde a cada ID del croquis. |
| [georreferencia.json](georreferencia.json) | Esquinas de `plano_2d.png` (1955 × 1670 px, 1 px/m). |
| `Zacatenco_IPN.glb` y `Zacatenco_IPN_sin_marca.glb` | Modelo 3D con y sin marca. |
| `plano_2d.png` y `plano_2d_sin_marca.png` | Plano 2D con y sin marca. |

Encuadre: x de -1025 a 930 m y z de -835 a 835 m respecto del origen.

## Construcciones identificadas

| ID del croquis | Nombre | OSM | Niveles | Origen de los niveles |
| --- | --- | --- | ---: | --- |
| `administracion` | Secretaría de Administración (aproximado) | [way/94058802](https://www.openstreetmap.org/way/94058802) | 2 | Estimado; sin dato de niveles. Al norte de la Dirección General. Ubicación aproximada. |
| `atletismo` | Gimnasio de Atletismo | [way/421189792](https://www.openstreetmap.org/way/421189792) | 2 | Estimado; sin dato de niveles |
| `biblioteca-nacional` | Biblioteca Nacional de Ciencia y Tecnología Víctor Bravo Ahuja | [way/293807730](https://www.openstreetmap.org/way/293807730) | 2 | Estimado; sin dato de niveles |
| `burros` | Burros Blancos · instalaciones | [way/293808191](https://www.openstreetmap.org/way/293808191) | 2 | Estimado; sin dato de niveles |
| `cae-esia` | Centro de Apoyo a Estudiantes José Gómez Tagle Martínez | [way/424472084](https://www.openstreetmap.org/way/424472084) | 1 | ESIA · Volumen bajo estimado. |
| `cenac` | Centro Nacional de Cálculo · Edificio Inteligente | [way/94058801](https://www.openstreetmap.org/way/94058801) | 2 | Estimado; sin dato de niveles. Coordinación General del CENAC y Dirección de Cómputo y Comunicaciones. Al poniente de la Secretaría Académica. |
| `cenlex` | Centro de Lenguas Extranjeras Zacatenco | [way/293807821](https://www.openstreetmap.org/way/293807821) | 4 | building:levels=4 en OSM |
| `centro-cultural` | Centro Cultural Jaime Torres Bodet · El Queso | [way/293807088](https://www.openstreetmap.org/way/293807088) | 2 | Estimado; sin dato de niveles |
| `cheyennes` | Gimnasio de los Cheyennes | [way/293808112](https://www.openstreetmap.org/way/293808112) | 1 | building:levels=1 en OSM |
| `cic` | Centro de Investigación en Computación | [way/293808590](https://www.openstreetmap.org/way/293808590) | 2 | Estimado; sin dato de niveles |
| `ciclopista` | Ciclopista · edificio | [way/293808377](https://www.openstreetmap.org/way/293808377) | 2 | Estimado; sin dato de niveles |
| `cidetec` | Centro de Innovación y Desarrollo Tecnológico en Cómputo | [way/293808589](https://www.openstreetmap.org/way/293808589) | 3 | building:levels=3 en OSM |
| `cnmn` | Centro de Nanociencias y Micro y Nanotecnologías | [way/293808382](https://www.openstreetmap.org/way/293808382) | 2 | Estimado; sin dato de niveles |
| `cocendi` | Coordinación de Centros de Desarrollo Infantil | [way/423031206](https://www.openstreetmap.org/way/423031206) | 2 | Estimado; sin dato de niveles |
| `dae` | Dirección de Administración Escolar | [way/293807729](https://www.openstreetmap.org/way/293807729) | 2 | Estimado; sin dato de niveles. Av. Instituto Politécnico Nacional 1936, al oriente de ESIME. Para cambio de plantel consulta la convocatoria de la DAE. La DES está en la Secretaría Académica. |
| `deportes` | Dirección de Actividades Deportivas | [way/293807734](https://www.openstreetmap.org/way/293807734) | 2 | Estimado; sin dato de niveles. Al sur de la Alberca Olímpica. |
| `direccion-general` | Dirección General del IPN | [way/364043377](https://www.openstreetmap.org/way/364043377) | 3 | building:levels=3 en OSM. En la zona de gobierno, al norte de la Secretaría Académica. |
| `dojo` | Dojo Zacatenco | [way/1355849196](https://www.openstreetmap.org/way/1355849196) | 2 | Estimado; sin dato de niveles |
| `edificio-2` | ESIME · Edificio 2 | [way/293804631](https://www.openstreetmap.org/way/293804631) | 4 | ESIME · Directorio del IPN: planta baja y tres pisos (OSM decía 3). |
| `edificio-3` | ESIME · Edificio 3 | [way/293804632](https://www.openstreetmap.org/way/293804632) | 4 | ESIME · Directorio del IPN: planta baja y tres pisos (OSM decía 3). |
| `edificio-4` | ESIME · Edificio 4 | [way/293804633](https://www.openstreetmap.org/way/293804633) | 4 | ESIME · Directorio del IPN: planta baja y tres pisos (OSM decía 3). |
| `edificio-5` | ESIME · Edificio 5 | [way/293804634](https://www.openstreetmap.org/way/293804634) | 4 | ESIME · Directorio del IPN: planta baja y tres pisos (OSM decía 3). |
| `edificio-6` | ESIQIE · Edificio 6 | [way/293804730](https://www.openstreetmap.org/way/293804730) | 4 | ESIQIE · Analogía con los edificios 2 a 5 de ESIME Zacatenco, de la misma planta: planta baja y tres pisos. OSM no da niveles. |
| `edificio-8` | ESIQIE · Edificio 8 | [way/293804732](https://www.openstreetmap.org/way/293804732) | 4 | ESIQIE · Analogía con los edificios 2 a 5 de ESIME Zacatenco, de la misma planta: planta baja y tres pisos. OSM no da niveles. |
| `edificio-z` | Edificio Z · ESIME y ESIQIE | [way/293805608](https://www.openstreetmap.org/way/293805608) | 4 | ESIME · Directorio del IPN: planta baja y tres pisos; tesis IPN 14076, p. 39. ESIQIE · Analogía con los edificios 2 a 5 de ESIME Zacatenco, de la misma planta: planta baja y tres pisos. OSM no da niveles. |
| `encb-zacatenco` | ENCB Zacatenco · Edificio 15 | [way/1312941995](https://www.openstreetmap.org/way/1312941995) | 3 | building:levels=3 en OSM |
| `escom` | Escuela Superior de Cómputo · Gobierno | [way/753788859](https://www.openstreetmap.org/way/753788859) | 2 | Estimado; sin dato de niveles |
| `esfm` | Escuela Superior de Física y Matemáticas · Edificio 9 | [way/293804733](https://www.openstreetmap.org/way/293804733) | 4 | ESFM · Analogía con los edificios 2 a 5 de ESIME Zacatenco, de la misma planta: planta baja y tres pisos. OSM no da niveles. |
| `esia-zacatenco` | ESIA Zacatenco · Edificios 10, 11 y 12 | [way/420417792](https://www.openstreetmap.org/way/420417792) | 4 | building:levels=4 en OSM |
| `esime-zacatenco` | ESIME Zacatenco · Edificio 1 | [way/293805619](https://www.openstreetmap.org/way/293805619) | 4 | building:levels=4 en OSM |
| `esiqie` | ESIQIE · Edificio 7 | [way/293804731](https://www.openstreetmap.org/way/293804731) | 4 | ESIQIE · Analogía con los edificios 2 a 5 de ESIME Zacatenco, de la misma planta: planta baja y tres pisos. OSM no da niveles. |
| `esit` | Escuela Superior de Ingeniería Textil | [way/293806675](https://www.openstreetmap.org/way/293806675) | 2 | Estimado; sin dato de niveles |
| `gestion` | Gestión Estratégica (aproximado) | [way/94058806](https://www.openstreetmap.org/way/94058806) | 2 | Estimado; sin dato de niveles. Denominación del diagnóstico del IPN. Ubicación aproximada en la zona de gobierno. |
| `gimnasio` | Gimnasio Central | [way/293807737](https://www.openstreetmap.org/way/293807737) | 3 | building:levels=3 en OSM |
| `innovacion` | Secretaría de Innovación e Integración Social | [way/94058805](https://www.openstreetmap.org/way/94058805) | 2 | Estimado; sin dato de niveles. Edificio al sur de la Secretaría Académica, próximo a Juan de Dios Bátiz. |
| `laboratorios` | ESIME · Laboratorios Pesados | [way/293804734](https://www.openstreetmap.org/way/293804734) | 2 | Estimado; sin dato de niveles |
| `planetario` | Planetario Luis Enrique Erro | [way/293807823](https://www.openstreetmap.org/way/293807823) | 1 | building:levels=1 en OSM |
| `poi` | Patronato de Obras e Instalaciones (aproximado) | [way/94058804](https://www.openstreetmap.org/way/94058804) | 2 | Estimado; sin dato de niveles. Al norte del Edificio Inteligente, según el plano de conjunto. Confirma la oficina antes de acudir. |
| `secretaria-academica` | Secretaría Académica · DES y DEMS (aproximado) | [way/94058803](https://www.openstreetmap.org/way/94058803) | 2 | Estimado; sin dato de niveles. Av. Luis Enrique Erro. Dirección de Educación Superior en el primer piso y Dirección de Educación Media Superior en planta baja. La DAE está en otro edificio. |
| `servicio-medico` | Servicio Médico Central Zacatenco | [way/293808122](https://www.openstreetmap.org/way/293808122) | 2 | Estimado; sin dato de niveles |
| `tecnopoli` | Tecnópoli | [way/293808383](https://www.openstreetmap.org/way/293808383) | 3 | building:levels=3 en OSM |
| `upiem` | UPIEM · Gobierno (aproximado) | `plano/edificio-04` | 1 | UPIEM · La planta de conjunto no da niveles; se supone uno. El diagnóstico ambiental de la UPIEM habla de cubiertas de lámina de aluminio. Posición estimada a partir de la planta de conjunto del IPN. |

## Construcciones sin identificar

La maqueta dibuja 123 construcciones sin asignarles un ID del croquis. La primera columna indica la procedencia de cada huella.

| Huella | Nombre | Niveles |
| --- | --- | ---: |
| `plano/edificio-14` | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |
| `plano/edificio-36` | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |
| `plano/edificio-48` | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |
| `plano/edificio-49` | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |
| `plano/edificio-50` | Construcción sin identificar | 2 (Estimado; sin dato de niveles) |
| `plano/edificio-60` | Construcción sin identificar | 2 (Estimado; sin dato de niveles) |
| `plano/edificio-61` | Construcción sin identificar | 2 (Estimado; sin dato de niveles) |
| `plano/edificio-62` | Construcción sin identificar | 2 (Estimado; sin dato de niveles) |
| `plano/edificio-63` | Construcción sin identificar | 2 (Estimado; sin dato de niveles) |
| `plano/edificio-64` | Construcción sin identificar | 2 (Estimado; sin dato de niveles) |
| `plano/edificio-65` | Construcción sin identificar | 2 (Estimado; sin dato de niveles) |
| `plano/edificio-66` | Construcción sin identificar | 2 (Estimado; sin dato de niveles) |
| `plano/edificio-67` | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |
| `plano/edificio-68` | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |
| `plano/edificio-70` | Construcción sin identificar | 2 (Estimado; sin dato de niveles) |
| `plano/edificio-71` | Construcción sin identificar | 2 (Estimado; sin dato de niveles) |
| `plano/sanitarios-oriente` | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |
| [way/168083467](https://www.openstreetmap.org/way/168083467) | Construcción sin identificar | 2 (Estimado; sin dato de niveles) |
| [way/168083468](https://www.openstreetmap.org/way/168083468) | Laboratorios ISISA (nombre en OSM) | 2 (Estimado; sin dato de niveles) |
| [way/293805764](https://www.openstreetmap.org/way/293805764) | Laboratorios (nombre en OSM) | 2 (Estimado; sin dato de niveles) |
| [way/293805765](https://www.openstreetmap.org/way/293805765) | Biblioteca de ESIQIE (nombre en OSM) | 2 (Estimado; sin dato de niveles) |
| [way/293805766](https://www.openstreetmap.org/way/293805766) | Biblioteca ESFM (nombre en OSM) | 2 (Estimado; sin dato de niveles) |
| [way/293807084](https://www.openstreetmap.org/way/293807084) | Laboratorios ESFM (nombre en OSM) | 2 (Estimado; sin dato de niveles) |
| [way/293807735](https://www.openstreetmap.org/way/293807735) | Librería del IPN (nombre en OSM) | 1 (Estimado; construcción de menos de 150 m²) |
| [way/293807822](https://www.openstreetmap.org/way/293807822) | Edificio Constelaciones (nombre en OSM) | 3 (building:levels=3 en OSM) |
| [way/293808384](https://www.openstreetmap.org/way/293808384) | Coordinación del Sistema Institucional de Información (nombre en OSM) | 2 (Estimado; sin dato de niveles) |
| [way/293808385](https://www.openstreetmap.org/way/293808385) | Farmacia (nombre en OSM) | 3 (building:levels=3 en OSM) |
| [way/293808386](https://www.openstreetmap.org/way/293808386) | Construcción sin identificar | 3 (building:levels=3 en OSM) |
| [way/293808588](https://www.openstreetmap.org/way/293808588) | Bioquímica (nombre en OSM) | 2 (building:levels=2 en OSM) |
| [way/293808593](https://www.openstreetmap.org/way/293808593) | Laboratorios (nombre en OSM) | 3 (building:levels=3 en OSM) |
| [way/293808596](https://www.openstreetmap.org/way/293808596) | Edificio 1 (nombre en OSM) | 3 (building:levels=3 en OSM) |
| [way/293808598](https://www.openstreetmap.org/way/293808598) | Edificio 2 (nombre en OSM) | 3 (building:levels=3 en OSM) |
| [way/293808679](https://www.openstreetmap.org/way/293808679) | Auditorio Ing. Alejo Peralta (nombre en OSM) | 2 (Estimado; sin dato de niveles) |
| [way/293884317](https://www.openstreetmap.org/way/293884317) | La Isla (nombre en OSM) | 2 (Estimado; sin dato de niveles) |
| [way/293884321](https://www.openstreetmap.org/way/293884321) | Cafetería 2 (nombre en OSM) | 2 (Estimado; sin dato de niveles) |
| [way/293884324](https://www.openstreetmap.org/way/293884324) | Cafetería 3 (nombre en OSM) | 2 (Estimado; sin dato de niveles) |
| [way/293884326](https://www.openstreetmap.org/way/293884326) | Cafetería 4 (nombre en OSM) | 2 (Estimado; sin dato de niveles) |
| [way/293884328](https://www.openstreetmap.org/way/293884328) | Cafetería 6 (nombre en OSM) | 2 (Estimado; sin dato de niveles) |
| [way/293884330](https://www.openstreetmap.org/way/293884330) | Cafetería 7 (nombre en OSM) | 2 (Estimado; sin dato de niveles) |
| [way/293884332](https://www.openstreetmap.org/way/293884332) | Cafetería 8 (nombre en OSM) | 2 (Estimado; sin dato de niveles) |
| [way/293884334](https://www.openstreetmap.org/way/293884334) | Cafetería 9 (nombre en OSM) | 2 (Estimado; sin dato de niveles) |
| [way/359873611](https://www.openstreetmap.org/way/359873611) | Construcción sin identificar | 2 (building:levels=2 en OSM) |
| [way/359873612](https://www.openstreetmap.org/way/359873612) | Construcción sin identificar | 2 (building:levels=2 en OSM) |
| [way/421576236](https://www.openstreetmap.org/way/421576236) | Construcción sin identificar | 2 (Estimado; sin dato de niveles) |
| [way/421576237](https://www.openstreetmap.org/way/421576237) | Construcción sin identificar | 2 (Estimado; sin dato de niveles) |
| [way/421576238](https://www.openstreetmap.org/way/421576238) | Construcción sin identificar | 2 (Estimado; sin dato de niveles) |
| [way/421576239](https://www.openstreetmap.org/way/421576239) | Construcción sin identificar | 2 (Estimado; sin dato de niveles) |
| [way/421576240](https://www.openstreetmap.org/way/421576240) | Construcción sin identificar | 2 (Estimado; sin dato de niveles) |
| [way/421576241](https://www.openstreetmap.org/way/421576241) | Construcción sin identificar | 2 (Estimado; sin dato de niveles) |
| [way/421576242](https://www.openstreetmap.org/way/421576242) | Construcción sin identificar | 2 (Estimado; sin dato de niveles) |
| [way/421576243](https://www.openstreetmap.org/way/421576243) | Construcción sin identificar | 3 (building:levels=3 en OSM) |
| [way/423031207](https://www.openstreetmap.org/way/423031207) | Construcción sin identificar | 2 (Estimado; sin dato de niveles) |
| [way/423031208](https://www.openstreetmap.org/way/423031208) | Construcción sin identificar | 2 (Estimado; sin dato de niveles) |
| [way/423031209](https://www.openstreetmap.org/way/423031209) | Construcción sin identificar | 2 (Estimado; sin dato de niveles) |
| [way/423031210](https://www.openstreetmap.org/way/423031210) | Construcción sin identificar | 2 (Estimado; sin dato de niveles) |
| [way/423031211](https://www.openstreetmap.org/way/423031211) | Construcción sin identificar | 2 (Estimado; sin dato de niveles) |
| [way/423031212](https://www.openstreetmap.org/way/423031212) | Construcción sin identificar | 2 (Estimado; sin dato de niveles) |
| [way/423031213](https://www.openstreetmap.org/way/423031213) | Construcción sin identificar | 2 (Estimado; sin dato de niveles) |
| [way/423031214](https://www.openstreetmap.org/way/423031214) | Construcción sin identificar | 2 (Estimado; sin dato de niveles) |
| [way/423031215](https://www.openstreetmap.org/way/423031215) | Construcción sin identificar | 2 (Estimado; sin dato de niveles) |
| [way/424472061](https://www.openstreetmap.org/way/424472061) | Construcción sin identificar | 2 (Estimado; sin dato de niveles) |
| [way/424472062](https://www.openstreetmap.org/way/424472062) | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |
| [way/424472063](https://www.openstreetmap.org/way/424472063) | Establo de Burros (nombre en OSM) | 1 (Estimado; construcción de menos de 150 m²) |
| [way/424472064](https://www.openstreetmap.org/way/424472064) | Construcción sin identificar | 2 (Estimado; sin dato de niveles) |
| [way/424472077](https://www.openstreetmap.org/way/424472077) | Construcción sin identificar | 2 (Estimado; sin dato de niveles) |
| [way/424472081](https://www.openstreetmap.org/way/424472081) | Construcción sin identificar | 2 (Estimado; sin dato de niveles) |
| [way/424472085](https://www.openstreetmap.org/way/424472085) | Construcción sin identificar | 2 (Estimado; sin dato de niveles) |
| [way/526032465](https://www.openstreetmap.org/way/526032465) | Construcción sin identificar | 2 (Estimado; sin dato de niveles) |
| [way/526032466](https://www.openstreetmap.org/way/526032466) | Construcción sin identificar | 2 (Estimado; sin dato de niveles) |
| [way/526032467](https://www.openstreetmap.org/way/526032467) | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |
| [way/526032468](https://www.openstreetmap.org/way/526032468) | Construcción sin identificar | 2 (Estimado; sin dato de niveles) |
| [way/526095270](https://www.openstreetmap.org/way/526095270) | Construcción sin identificar | 2 (Estimado; sin dato de niveles) |
| [way/526180015](https://www.openstreetmap.org/way/526180015) | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |
| [way/526180016](https://www.openstreetmap.org/way/526180016) | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |
| [way/526180017](https://www.openstreetmap.org/way/526180017) | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |
| [way/526180018](https://www.openstreetmap.org/way/526180018) | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |
| [way/526180019](https://www.openstreetmap.org/way/526180019) | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |
| [way/526180020](https://www.openstreetmap.org/way/526180020) | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |
| [way/526180021](https://www.openstreetmap.org/way/526180021) | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |
| [way/526837148](https://www.openstreetmap.org/way/526837148) | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |
| [way/536755942](https://www.openstreetmap.org/way/536755942) | Construcción sin identificar | 2 (Estimado; sin dato de niveles) |
| [way/537368352](https://www.openstreetmap.org/way/537368352) | Construcción sin identificar | 2 (Estimado; sin dato de niveles) |
| [way/537368353](https://www.openstreetmap.org/way/537368353) | Construcción sin identificar | 2 (Estimado; sin dato de niveles) |
| [way/753788860](https://www.openstreetmap.org/way/753788860) | Construcción sin identificar | 2 (Estimado; sin dato de niveles) |
| [way/1036889952](https://www.openstreetmap.org/way/1036889952) | Barra de Café Gestión Escolar (nombre en OSM) | 1 (Estimado; construcción de menos de 150 m²) |
| [way/1046691114](https://www.openstreetmap.org/way/1046691114) | Edificio 3 (nombre en OSM) | 2 (building:levels=2 en OSM) |
| [way/1088051103](https://www.openstreetmap.org/way/1088051103) | Edificio 4 (nombre en OSM) | 2 (building:levels=2 en OSM) |
| [way/1088051110](https://www.openstreetmap.org/way/1088051110) | Auditorio Escom (nombre en OSM) | 2 (Estimado; sin dato de niveles) |
| [way/1312942028](https://www.openstreetmap.org/way/1312942028) | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |
| [way/1312942029](https://www.openstreetmap.org/way/1312942029) | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |
| [way/1312942030](https://www.openstreetmap.org/way/1312942030) | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |
| [way/1312942031](https://www.openstreetmap.org/way/1312942031) | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |
| [way/1312942032](https://www.openstreetmap.org/way/1312942032) | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |
| [way/1312942033](https://www.openstreetmap.org/way/1312942033) | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |
| [way/1312942034](https://www.openstreetmap.org/way/1312942034) | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |
| [way/1312942035](https://www.openstreetmap.org/way/1312942035) | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |
| [way/1312942036](https://www.openstreetmap.org/way/1312942036) | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |
| [way/1312942037](https://www.openstreetmap.org/way/1312942037) | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |
| [way/1312942038](https://www.openstreetmap.org/way/1312942038) | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |
| [way/1312942039](https://www.openstreetmap.org/way/1312942039) | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |
| [way/1312942040](https://www.openstreetmap.org/way/1312942040) | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |
| [way/1312942041](https://www.openstreetmap.org/way/1312942041) | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |
| [way/1312942042](https://www.openstreetmap.org/way/1312942042) | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |
| [way/1312942043](https://www.openstreetmap.org/way/1312942043) | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |
| [way/1312942044](https://www.openstreetmap.org/way/1312942044) | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |
| [way/1312942045](https://www.openstreetmap.org/way/1312942045) | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |
| [way/1390572463](https://www.openstreetmap.org/way/1390572463) | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |
| [way/1390572464](https://www.openstreetmap.org/way/1390572464) | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |
| [way/1390572465](https://www.openstreetmap.org/way/1390572465) | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |
| [way/1390572466](https://www.openstreetmap.org/way/1390572466) | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |
| [way/1390572467](https://www.openstreetmap.org/way/1390572467) | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |
| [way/1390572468](https://www.openstreetmap.org/way/1390572468) | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |
| [way/1390572469](https://www.openstreetmap.org/way/1390572469) | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |
| [way/1390572470](https://www.openstreetmap.org/way/1390572470) | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |
| [way/1390572471](https://www.openstreetmap.org/way/1390572471) | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |
| [way/1390572472](https://www.openstreetmap.org/way/1390572472) | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |
| [way/1390572473](https://www.openstreetmap.org/way/1390572473) | Construcción sin identificar | 2 (Estimado; sin dato de niveles) |
| [way/1390572474](https://www.openstreetmap.org/way/1390572474) | Construcción sin identificar | 2 (Estimado; sin dato de niveles) |
| [way/1541838613](https://www.openstreetmap.org/way/1541838613) | Construcción sin identificar | 2 (Estimado; sin dato de niveles) |
| [way/1541838614](https://www.openstreetmap.org/way/1541838614) | Construcción sin identificar | 2 (Estimado; sin dato de niveles) |
| [way/1541972844](https://www.openstreetmap.org/way/1541972844) | Establo Burros IPN (nombre en OSM) | 1 (building:levels=1 en OSM) |
| [way/1541972845](https://www.openstreetmap.org/way/1541972845) | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |
| [way/1541972846](https://www.openstreetmap.org/way/1541972846) | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |

## Pendientes de campo

- Confirmar niveles, accesos y la identificación de las construcciones sin nombre.
- Confirmar los horarios de los accesos, los cruces, las rampas y los [enlaces estimados](RUTAS.md).
