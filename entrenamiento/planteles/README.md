# Reconocimiento y fotos de los planteles IPN

Extiende a los 7 planteles el método que ya usan UAM Azcapotzalco y ESCOM. **Estado (19 dic 2026): el código está listo y probado; falta el corpus de fotos de los planteles.**

## Qué son los dos corpus de origen

| Corpus | Dónde | Fotos | Uso |
|---|---|---|---|
| UAM Azcapotzalco | repo navegacion-uam-equipo-00, `entrenamiento/corpus/uam` | 157 fotos de alumnos (Tarea 2, issues, Práctica 3); 118 exteriores únicos de 22 grupos | Galería que reconoce el Edificio T con la cámara; fotos como evidencia para detalles del modelo 3D (escalera de T, paneles de W, cerámica de P1, cubierta de P4) |
| ESCOM | este repo, `entrenamiento/corpus/ficha.md` | 139 fotos de 20 alumnos y una fuente adicional | Galería de Laboratorios, Gobierno y edificios 1–4 |

No son fotos de internet: las tomaron alumnos. Los originales tienen caras, nombres y ubicación, así que **no están en ningún repositorio**. En UAM sólo se publicó una copia con caras pixeladas.

## Método (sin cambios)

1. El extractor congelado `escom_embeddings.tflite` (MobileNetV3Large) convierte cada foto en 960 números, con 3 vistas por foto.
2. Se evalúa dejando fuera a cada grupo de autores, con el recorte central como el teléfono.
3. Una clase necesita al menos 5 fotos de 2 grupos; si no, cuenta como «otro», que nunca da destino.
4. Umbral por clase: el menor con precisión ≥ 90 % y al menos 5 aceptadas.

Las clases son los **IDs de edificio de cada maqueta** ([clases_planteles.json](clases_planteles.json)); no se crean edificios nuevos.

## Prueba del código con el corpus UAM pixelado

`galeria_planteles.py` se corrió sobre las 157 fotos pixeladas que ya están publicadas en el repo UAM (sin copiarlas aquí):

| | Publicado (originales) | Este código (pixeladas) |
|---|---:|---:|
| Fotos / grupos | 118 / 22 | 118 / 22 |
| Exactitud, 6 clases | 54 % | 55 % |
| Umbral de T elegido | 0,74 | 0,74 |
| T: precisión / recobrado | 90,5 % / 76 % | 92,9 % / 78 % |

La regla eligió el mismo umbral por sí sola. La pequeña diferencia viene de usar las copias pixeladas. Esto prueba el código, **no** el reconocimiento en los planteles IPN.

## Lo que falta: fotos de cada plantel

Dos caminos, se pueden combinar:

1. **Fotos públicas con licencia libre** (Wikimedia Commons, CC0/CC BY/CC BY-SA). `buscar_commons.py` las baja a una carpeta privada con autor, licencia y enlace. Hoy la red de la sesión bloquea `commons.wikimedia.org` y `upload.wikimedia.org`; hay que habilitarlos en el acceso de red. Esperamos pocas fotos por plantel (decenas, sobre todo de Zacatenco y UPIICSA), así que alcanzaría para pocos edificios.
2. **Fotos de alumnos**, como en UAM y ESCOM, con el [plan de captura](../instrucciones-toma-2.md): de 5 a 10 fotos por edificio, de al menos 2 personas, de día y de noche.

Con cualquiera de los dos, las fotos sirven también para el **detalle de fachadas** del modelo 3D (materiales, ventanas, rótulos), igual que en UAM. De las fotos sólo se guardan datos derivados (colores, número de ventanas, notas); nunca la foto.

## Nota sobre Wikimedia desde la nube (21 dic 2026)

Con los sitios ya permitidos, Wikimedia limitó las peticiones desde la dirección compartida de la nube (pidió esperas de hasta 10 minutos por petición). El script respeta esas esperas, pero así no termina en un tiempo útil. Desde una computadora personal el límite es mucho menor: correr ahí el paso 1 y compartir la carpeta resultante.

## Pasos con fotos

```sh
# 1) bajar fotos públicas (fuera del repo)
python entrenamiento/planteles/buscar_commons.py ~/corpus_ipn
# 2) etiquetar la columna «clase» del manifiesto con IDs de clases_planteles.json; marcar interior/excluir
# 3) entrenar y evaluar por plantel
python entrenamiento/planteles/galeria_planteles.py ~/corpus_ipn/imagenes ~/corpus_ipn/manifiesto.csv \
  app-kmp/androidApp/src/debug/assets/reconocimiento/escom_embeddings.tflite ~/corpus_ipn/salida
```

Dependencias: numpy, Pillow y un intérprete TFLite (`ai-edge-litert` o TensorFlow de `../modelo/requirements.txt`).

## Reglas

- Ninguna foto entra al repositorio; los scripts se niegan a escribir dentro de él.
- Pixelar caras antes de compartir cualquier copia; aun así no garantiza anonimato.
- Fotos de internet: sólo licencias libres sin NC ni ND, y se conserva el crédito de cada autor.
- Una galería nueva queda como candidata; no se integra en la app ni en Play sin la decisión del profesor.
