# UPIIT · Fuentes y alcance

Consulta del 23 de diciembre de 2026. **Todavía no hay mapa:** falta bajar el trazo real del predio. Este archivo reúne lo que ya se comprobó.

## Dos sedes

| | Sede actual | Sede nueva |
| --- | --- | --- |
| Dónde | Guillermo Valle 11, Centro, C.P. 90000, Tlaxcala ([UPIIT](https://www.upiit.ipn.mx/)) | Predio «Huixcolotitla», sección sexta, Contla de Juan Cuamatzi ([Congreso de Tlaxcala](https://congresodetlaxcala.gob.mx/congreso-del-estado-avala-donacion-predio-al-ipn-fortalecer-infraestructura-educativa-tlaxcala/)) |
| Estado | En uso. Es la antigua Plaza Bicentenario ([Generación Press, 2020](https://generacionpress.info/anuncia-gobernador-que-se-instalara-campus-del-ipn-en-tlaxcala-ocupara-las-instalaciones-de-la-plaza-bicentenario/)); inaugurada como UPIIT en noviembre de 2022 ([UPIIT](https://upiit.ipn.mx/conocenos/instalaciones.html)) | En obra. Primera etapa prevista para el primer trimestre de 2027 ([24 Horas, dic. 2026](https://24-horas.mx/mexico/sheinbaum-supervisa-nuevo-campus-ipn-tlaxcala-contla-2027/)) |
| Futuro | La UPIIT la dejará al mudarse; el estado anunció que será del Conservatorio Nacional ([ABC Tlaxcala, mayo 2026](https://abctlax.com/elefante-blanco-sera-conservatorio-nacional-anuncia-cuellar/)) | Será la sede definitiva |
| Superficie | Sin fuente | 61,352.38 m² de terreno (Congreso de Tlaxcala) |
| Trazo | Hay un contorno con el nombre de la escuela en OpenStreetMap | No se encontró plano ni contorno |

El mapa se prepara para la **sede actual**, porque es la que está en uso y la única con trazo localizado.

## Sede nueva: qué se sabe

La primera etapa lleva cinco edificios ([Síntesis, mayo 2026](https://sintesis.mx/2026/05/29/nuevo-campus-del-ipn-contara-cinco-edificios-capacidad-inicial-mil-estudiantes/)): gobierno, 24 aulas, laboratorios ligeros, laboratorios especializados y auditorio. También cancha multifuncional, plaza cívica, explanada, andadores, áreas verdes y 80 cajones ([Canal Tu Opinión, nov. 2026](https://canaltuopinion.com/ipn-construye-nuevo-campus-en-tlaxcala-ofrecera-cinco-ingenierias-y-tendra-capacidad-para-mil-920-estudiantes/)).

Las fuentes no coinciden en dos datos: el auditorio tiene 170 lugares en unas y 257 en [Construnoticias](https://construnoticias.com/2026/12/22/ipn-construye-nueva-unidad-academica-en-tlaxcala-con-inversion-de-149-9-millones-de-pesos/), y esta última da 11,632 m² sin decir si son de terreno o de construcción. Ninguna trae niveles por edificio, plano de conjunto, ni medidas y colindancias.

## Sede actual: qué se sabe

Los espacios están en [inventario.json](inventario.json), cada uno con su fuente. Proceden de la página de instalaciones y de las memorias del IPN de 2022, 2023 y 2024.

## Lo que falta

- **Contorno, edificios y accesos:** OpenStreetMap, con `descargar-osm.mjs`.
- **Patio, estacionamiento, aulas provisionales y arbolado:** imagen aérea, con `muestreo-aereo.html`. En lo que se alcanzó a ver, OSM trae pocos elementos dentro del predio.
- **Fachadas, techos y niveles:** fotos de la página de instalaciones. No se han revisado.
- **Google Maps:** no se usó. Sus [condiciones](https://www.google.com/intl/en-GB/help/terms_maps/) restringen copiar el contenido y crear a partir de él otros datos cartográficos para un servicio sustituto; no se encontró en ese texto una mención expresa al modelado 3D.
