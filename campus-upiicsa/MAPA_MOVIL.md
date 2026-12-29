# UPIICSA · mapa móvil

La app muestra UPIICSA en las vistas Mapa, 2D y 3D, sin rutas ni cámara en este mapa. El plano y el modelo se generan con [generador-planteles](../generador-planteles/README.md) y conservan los identificadores del [croquis web](index.html).

## Fuentes y precisión

- **Geometría.** Huellas, superficies, caminos y árboles de OpenStreetMap, extracto con base del 2026-12-16. Datos bajo ODbL 1.0, © colaboradores de OpenStreetMap. [Extracto](osm.json) · [Licencia](https://www.openstreetmap.org/copyright).
- **Identificación.** Nombres de los edificios en OSM contrastados con las descripciones del croquis y con las calles que las rodean en OSM (Resina y avenida Té al poniente y al sur, Canela al norte).
- **Imagen aérea.** Esri World Imagery (Esri, Maxar, Earthstar Geographics), z19, consulta del 2026-12-23. Se estiman 482 árboles, las manchas de pasto y pavimento y el tono de 24 azoteas. Son estimaciones. La imagen no se guarda. [Datos derivados](referencia-aerea.json).
- **Alturas.** Entrepiso estimado de 3.4 m, el mismo que ESCOM. Cada construcción indica de dónde sale su número de niveles.
- **Georreferencia.** Proyección local equirectangular con origen en 19.3955219, -99.092214. El plano y el GLB comparten el mismo encuadre. El contraste aéreo permite estimar acabados y vegetación. La precisión de las huellas depende de la cartografía de origen y falta comprobarla en campo.
- **Puertas.** 12 accesos con reja abierta, 9 casetas y 19 vigilantes ilustrativos; su lugar es aproximado. [Criterio](../generador-planteles/README.md#rejas-puertas-y-vigilancia).

[Revisión por zonas y pendientes de campo](../generador-planteles/REVISION_50_ZONAS_2026-12-27.md)

## Archivos

| Archivo | Contenido |
| --- | --- |
| [maqueta.json](maqueta.json) | Predio, construcciones, superficies y caminos en metros locales (x al este, z al sur). |
| [correspondencia.json](correspondencia.json) | Qué huella de OSM corresponde a cada ID del croquis. |
| [georreferencia.json](georreferencia.json) | Esquinas de `plano_2d.png` (1950 × 1290 px, 3 px/m). |
| `UPIICSA_IPN.glb` y `UPIICSA_IPN_sin_marca.glb` | Modelo 3D con y sin marca. |
| `plano_2d.png` y `plano_2d_sin_marca.png` | Plano 2D con y sin marca. |

Encuadre: x de -325 a 325 m y z de -215 a 215 m respecto del origen.

## Construcciones identificadas

| ID del croquis | Nombre | OSM | Niveles | Origen de los niveles |
| --- | --- | --- | ---: | --- |
| `basicas` | Edificio de Formación Básica | [way/460830575](https://www.openstreetmap.org/way/460830575) | 4 | PB y tres pisos: el plano del IPN sitúa la academia de Física en el piso 3. OSM indica 3. |
| `culturales` | Edificio de Actividades Culturales | [relation/6808095](https://www.openstreetmap.org/relation/6808095) | 2 | Planta baja y primer piso según el croquis. |
| `gimnasio` | Gimnasio | [way/460830577](https://www.openstreetmap.org/way/460830577) | 2 | Planta baja y primer piso según el croquis. Huella sin nombre en OSM, identificada por su posición al norte de Pesados y junto al Salón de los espejos. |
| `gobierno` | Edificio de Gobierno | [relation/6810015](https://www.openstreetmap.org/relation/6810015) | 2 | Gestión Escolar en planta baja y Dirección en el primer piso según el croquis; OSM indica 1 nivel. |
| `graduados` | Edificio de Graduados (SEPI) | [relation/6808094](https://www.openstreetmap.org/relation/6808094) | 3 | El croquis sitúa la Sala de Consejo en el segundo piso; OSM indica 2 niveles. |
| `ingenieria` | Desarrollo Profesional Específico (Ingeniería) | [way/460830574](https://www.openstreetmap.org/way/460830574) | 4 | Cuatro niveles visibles en fotografías libres de 2007 y 2017; el directorio del IPN llega al piso 3 (aula 310). OSM indica 3. OSM lo llama «Ciencias de la Ingeniería». |
| `ligeros` | Laboratorios Ligeros | [way/460830576](https://www.openstreetmap.org/way/460830576) | 2 | Laboratorios 1 a 6 en planta baja y 7 a 12 en el primer piso según el croquis. |
| `pesados` | Competencias Integrales e Institucionales (Pesados) | [way/216808581](https://www.openstreetmap.org/way/216808581) | 2 | Talleres en planta baja y salas SUN y Cisco en el primer piso según el plano y el directorio del IPN; OSM indica 1 nivel. |
| `sociales` | Estudios Profesionales Genéricos (Sociales) | [way/460830573](https://www.openstreetmap.org/way/460830573) | 4 | PB y tres pisos: el directorio del IPN sitúa la academia de Finanzas en el piso 3. OSM indica 3. OSM lo llama «Ciencias Administrativas»; el croquis ubica aquí las academias de Administración, Economía y Finanzas. |

## Construcciones sin identificar

La maqueta dibuja 15 construcciones sin asignarles un ID del croquis. La primera columna indica la procedencia de cada huella.

| Huella | Nombre | Niveles |
| --- | --- | ---: |
| [way/461008105](https://www.openstreetmap.org/way/461008105) | Construcción sin identificar | 1 (Cubierta ligera) |
| [way/461008106](https://www.openstreetmap.org/way/461008106) | Construcción sin identificar | 1 (Cubierta ligera) |
| [way/461008107](https://www.openstreetmap.org/way/461008107) | Construcción sin identificar | 1 (Cubierta ligera) |
| [way/461008108](https://www.openstreetmap.org/way/461008108) | Construcción sin identificar | 1 (Cubierta ligera) |
| [way/461008109](https://www.openstreetmap.org/way/461008109) | Construcción sin identificar | 1 (Cubierta ligera) |
| [way/461008110](https://www.openstreetmap.org/way/461008110) | Construcción sin identificar | 1 (Cubierta ligera) |
| [way/461008111](https://www.openstreetmap.org/way/461008111) | Construcción sin identificar | 1 (Cubierta ligera) |
| [way/461008112](https://www.openstreetmap.org/way/461008112) | Construcción sin identificar | 1 (Cubierta ligera) |
| [way/461008113](https://www.openstreetmap.org/way/461008113) | Construcción sin identificar | 1 (Cubierta ligera) |
| [way/461008114](https://www.openstreetmap.org/way/461008114) | Construcción sin identificar | 1 (Cubierta ligera) |
| [way/461008115](https://www.openstreetmap.org/way/461008115) | Construcción sin identificar | 1 (Cubierta ligera) |
| [way/461008116](https://www.openstreetmap.org/way/461008116) | Construcción sin identificar | 1 (Cubierta ligera) |
| [way/461008117](https://www.openstreetmap.org/way/461008117) | Construcción sin identificar | 1 (Cubierta ligera) |
| [way/461171583](https://www.openstreetmap.org/way/461171583) | Salón de los espejos (nombre en OSM) | 1 (building:levels=1 en OSM) |
| [way/1309500417](https://www.openstreetmap.org/way/1309500417) | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |

## Pendientes de campo

- Confirmar niveles, accesos y la identificación de las construcciones sin nombre.
- Una red peatonal requiere trazar y validar caminos como en ESCOM antes de ofrecer rutas.
