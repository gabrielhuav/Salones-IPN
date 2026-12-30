# UPIIT · Fuentes y alcance

Consultas del 23, 24 y 27 de diciembre de 2026.

## Dos sedes

| | Sede actual | Sede nueva |
| --- | --- | --- |
| Dónde | Guillermo Valle 11, Centro, C.P. 90000, Tlaxcala ([UPIIT](https://www.upiit.ipn.mx/)) | Predio «Huixcolotitla», sección sexta, Contla de Juan Cuamatzi ([Congreso de Tlaxcala](https://congresodetlaxcala.gob.mx/congreso-del-estado-avala-donacion-predio-al-ipn-fortalecer-infraestructura-educativa-tlaxcala/)) |
| Estado | En uso. Es la antigua Plaza Bicentenario ([Generación Press, 2020](https://generacionpress.info/anuncia-gobernador-que-se-instalara-campus-del-ipn-en-tlaxcala-ocupara-las-instalaciones-de-la-plaza-bicentenario/)); inaugurada como UPIIT en noviembre de 2022 ([UPIIT](https://upiit.ipn.mx/conocenos/instalaciones.html)) | En obra. Primera etapa prevista para el primer trimestre de 2027 ([24 Horas, dic. 2026](https://24-horas.mx/mexico/sheinbaum-supervisa-nuevo-campus-ipn-tlaxcala-contla-2027/)) |
| Futuro | La UPIIT la dejará al mudarse; el estado anunció que será del Conservatorio Nacional ([ABC Tlaxcala, mayo 2026](https://abctlax.com/elefante-blanco-sera-conservatorio-nacional-anuncia-cuellar/)) | Será la sede definitiva |
| Superficie | 23 861 m² según el contorno de OSM; el mapa usa 20 428 m² | 61,352.38 m² de terreno (Congreso de Tlaxcala) |
| Trazo | Hay un contorno con el nombre de la escuela en OpenStreetMap | No se encontró plano ni contorno, tampoco en Overture Maps |

Este borrador muestra la **sede actual** porque es la única con trazo disponible. La decisión de cuál dejar en el mapa sigue abierta.

## Sede nueva: qué se sabe

La primera etapa lleva cinco edificios ([Síntesis, mayo 2026](https://sintesis.mx/2026/05/29/nuevo-campus-del-ipn-contara-cinco-edificios-capacidad-inicial-mil-estudiantes/)): gobierno, 24 aulas, laboratorios ligeros, laboratorios especializados y auditorio. También cancha multifuncional, plaza cívica, explanada, andadores, áreas verdes y 80 cajones ([Canal Tu Opinión, nov. 2026](https://canaltuopinion.com/ipn-construye-nuevo-campus-en-tlaxcala-ofrecera-cinco-ingenierias-y-tendra-capacidad-para-mil-920-estudiantes/)).

Las fuentes no coinciden en dos datos: el auditorio tiene 170 lugares en unas y 257 en [Construnoticias](https://construnoticias.com/2026/12/22/ipn-construye-nueva-unidad-academica-en-tlaxcala-con-inversion-de-149-9-millones-de-pesos/), y esta última da 11,632 m² sin decir si son de terreno o de construcción. Ninguna trae niveles por edificio, plano de conjunto, ni medidas y colindancias.

## Sede actual: de dónde sale cada cosa

| Sigla | Qué aporta | Fuente | Licencia |
| --- | --- | --- | --- |
| OSM | Contorno, Edificio de Gobierno, edificio norte, acceso vehicular, calles, cruces, rejas y fuente vecina | OpenStreetMap: [contorno](https://www.openstreetmap.org/way/96166907), [Gobierno](https://www.openstreetmap.org/way/324526718), [norte](https://www.openstreetmap.org/way/324526719), [acceso](https://www.openstreetmap.org/way/324526720) | ODbL 1.0, © colaboradores de OpenStreetMap |
| Google | Huella oriente (confianza 0.78) y construcción menor (0.70) | Google Open Buildings. Es un conjunto abierto de huellas, distinto de Google Maps | ODbL 1.0 en Overture |
| Microsoft | Mancha clara del patio poniente | Microsoft ML Buildings | ODbL 1.0 |
| Meta | Punto de la escuela, dentro de la huella mayor (confianza 0.93) | Meta, en Overture | [CDLA Permissive 2.0](https://cdla.dev/permissive-2-0/) |
| Esri | Franjas del patio, cubierta clara de Gobierno y gradas semicirculares al oriente | [World Imagery](https://server.arcgisonline.com/arcgis/rest/services/World_Imagery/MapServer), nivel 19 sobre el encuadre del plano | Observación visual el 27 de diciembre, sin incluir teselas ni suponer una fecha de captura |
| Meta/WRI | Copas de árbol y su altura | [High Resolution Canopy Height Maps](https://registry.opendata.aws/dataforgood-fb-forests/), 1 m, imagen del 3 de febrero de 2019 | CC BY 4.0 |
| IPN | Nombres de los espacios | [Instalaciones](https://upiit.ipn.mx/conocenos/instalaciones.html) y memorias [2022](https://www.ipn.mx/assets/files/secgeneral/docs/memorias/m2022/02-ns/upiittlax.pdf), [2023](https://ipn.mx/assets/files/secgeneral/docs/memorias/m2023/ns/upiit-tlax.pdf) y [2024](https://www.ipn.mx/assets/files/secgeneral/docs/memorias/m2024/ns/upiitxe.pdf) | Se citan los datos; no se reproduce ninguna foto |

Las cuatro primeras se leyeron en [Overture Maps](https://docs.overturemaps.org/attribution), versión 2026-12-16.0. Los espacios están en [inventario.json](inventario.json), cada uno con su fuente.

## Decisiones que conviene revisar

- **Límite oriente.** El contorno de OSM incluye el parque de la fuente, al otro lado de la calle Tepeticpac. El mapa se corta 4 m antes del eje de esa calle.
- **Edificio de Gobierno.** Se asigna a la huella mayor por su tamaño. El punto de la escuela en Overture cae ahí, pero ninguna fuente rotula el edificio. OSM trazó esa huella en 2017. La imagen de Esri permite separar una cubierta central clara de su borde gris, sin determinar alturas.
- **Plataforma oriente.** El semicírculo escalonado de la vista aérea coincide con la detección de Google. Se conserva la huella y se representa el ágora exterior que nombra el IPN. El uso, la ubicación exacta y el número de gradas están por confirmar.
- **Patio poniente.** Se distinguen dos franjas claras junto a Justo Sierra y pavimento continuo hacia la esquina del bulevar. Se conserva la interpretación como patio, con bordes aproximados.
- **Lugares propuestos.** Explanada, patio de maniobras, estacionamiento, ágora, caseta, puerta y domo existen según el IPN, pero su posición es una propuesta.
- **Revisión del 29 de diciembre de 2026.** Se miraron la vista satelital de Google Maps, Street View (junio de 2024) y fotos publicadas, sin calcar ni guardar imágenes. De ahí salen la fachada blanca con cristal verde, el tambor, la torre, el cilindro, la escalinata y la reja blanca con letras rojas; contornos y alturas están estimados a ojo.
- **Edificio nororiente.** No está en las bases abiertas. Se dibuja de forma aproximada porque se ve desde arriba y desde la calle. Falta un contorno de fuente libre.
- **Huella de Gobierno.** La de OpenStreetMap aparece unos 7 m al oriente de la imagen satelital. No se movió.
- **Aulas de 2024.** La memoria menciona más aulas provisionales. No aparecen en las bases abiertas y no se dibujaron.
- **Canchas.** Ninguna fuente registra una. En 2023 se jugó un torneo en el patio de maniobras.

## Qué mejoraría con cada fuente pendiente

| Fuente | Qué resolvería |
| --- | --- |
| Ortofoto reciente con fecha | Estado de las aulas de 2024 y los árboles, patios, estacionamiento, cajones, domo y cobertura actual del suelo |
| Fotos de upiit.ipn.mx | Fachadas, materiales, niveles y puerta principal |
| Visita o plano de la escuela | Nombres, alturas y accesos |

Google Maps no se usó. Sus [condiciones](https://www.google.com/intl/en-GB/help/terms_maps/) restringen copiar su contenido y crear con él otros datos cartográficos para un servicio sustituto.
