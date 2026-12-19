# Siete planteles · tercera ronda · 19 diciembre 2026

Gabriel vio la segunda ronda: «ya se ve mejor pero no está al nivel de la UAM». Las maquetas de la UAM llevan, además de los edificios, entradas, banquetas, guarniciones, luminarias, bancas, botes, casetas, equipos de azotea, autos y personas dentro del GLB. Esta ronda agrega eso a los siete planteles, derivado de la geometría de OpenStreetMap con reglas fijas (`generador-planteles/entorno.mjs`). La imagen aérea de Esri y OpenStreetMap siguieron bloqueados en la red. Ninguna huella, ID, nivel, encuadre del PNG ni georreferencia cambió.

## Qué se agregó

| Elemento | Cuántos | Regla | Exactitud |
| --- | --- | --- | --- |
| Entradas: puerta acristalada, marquesina y dos columnas | 51 | Donde un andador peatonal de OSM termina a menos de 2.5 m de una fachada; máximo tres por construcción | El lugar sale de OSM; la puerta y la marquesina son supuestos |
| Banqueta de 1.8 m y 15 cm de alto | Alrededor de cada construcción | Contorno de la huella desplazado | Supuesto, como en la UAM |
| Luminarias | 389 | Cada 24 m a un lado de los caminos; no en canchas ni construcciones | Ilustrativas |
| Bancas y botes de basura | 214 y 101 | Cada 36 m del otro lado de los andadores, y dos a los lados de cada entrada | Ilustrativos |
| Caseta y pluma | 10 | En los accesos vehiculares de la barda, del lado de dentro, fuera de estacionamientos | Supuesto |
| Tinacos y cubos de escalera | 192 y 59 | Sobre las azoteas de más de 150 m² (cubo a partir de 400 m²), a más de 1.8 m del borde | Ilustrativos: no se observaron |
| Guarniciones y eje vial | Bordes de estacionamientos y vialidades | Guarnición de 15 cm; eje amarillo discontinuo de 3 m | Supuesto |
| Autos | 1 376 | Dos tercios de los cajones de la segunda ronda | Decorativos, no son un conteo |
| Personas | 404 | En los andadores peatonales y en las entradas | Decorativas |

El suelo sin pavimentar del predio pasa del beige, que se leía como una explanada de concreto en todo el plantel, al tono que usan ESCOM y la UAM (`#b1be94`, verde terroso). Lo pavimentado va encima. Los jardines de OSM y del croquis quedan un poco más verdes para distinguirse.

Del croquis de cada plantel, con su cita en `correspondencia.json`:

- **ESIME Zacatenco.** Testeros de ladrillo en los edificios 1 a 5 con su número, y «ESIME 1» en el edificio 1 («las letras metálicas ESIME y el número 1 sobre ladrillo»). El croquis lo dice de los edificios 1, 2 y 5; el 3 y el 4 se tratan igual por analogía. El rótulo va en los dos extremos porque el croquis no dice cuál.
- **UPIICSA.** Asta bandera de 15 m entre Culturales y Gobierno («El asta bandera aparece entre Culturales y Gobierno»). La bandera lleva las tres franjas, sin escudo.
- **UPIITA.** Los accesos del croquis, que está georreferenciado contra OSM (ajuste afín con unos 3 m de error), abren la barda donde ningún camino de OSM la cruzaba.

Autos y personas pasan de la vista al GLB, como en las unidades de la UAM; `vida-planteles.js` se quitó. El cielo, las texturas y la niebla siguen siendo sólo de la vista.

## Comprobación

- `verificar-planteles-ipn.mjs`, `verificar-campus-escom.mjs` y `sitio-web/verificar.mjs` en verde.
- `georreferencia.json` idéntica en los siete; PNG del mismo tamaño.
- Los rótulos y la bandera llevan su posición en la geometría, para que los límites del GLB queden en coordenadas del modelo.

## Pendiente

- **Detalle de cada edificio.** Lo que más distingue a la UAM (columnatas, celosías, marquesinas, juntas, materiales y equipos de azotea observados en fotos e imagen aérea) necesita fotos o la imagen aérea de cada plantel.
- **Suelo sin clasificar.** OSM no dice si es pasto, plaza o estacionamiento en buena parte de ESIME Azcapotzalco, Culhuacán y Ticomán; se dibuja como suelo sin pavimentar, igual que en ESCOM.
- **Confirmar con Gabriel** la barda y los árboles ilustrativos de la segunda ronda.
