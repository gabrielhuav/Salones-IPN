# Reconocimiento de edificios de ESCOM

Android usa MobileNetV3Large congelada para representar cada imagen de la cámara con 960 valores. La app compara el vector con una galería y vota entre siete cuadros. Si la evidencia es insuficiente, responde «no sé». El cálculo se ejecuta en el teléfono y las rutas se habilitan sólo para un destino cartográfico compatible.

La variante de depuración conserva tres opciones de galería. La de Google Play no incluye la cámara. **Actual** es la galería original de la aplicación de origen, publicada allí como «Actual (0.5.0)», y sigue siendo la predeterminada. **Maestro confirmado** usa 74 fotos humanas de ESCOM. **Combinado experimental** incorpora referencias seleccionadas y sólo tiene calibración admisible para confirmar **Laboratorios**. [Resultados, condiciones y límites](comparacion_corpus/RESULTADOS.md) · [Ficha de la primera toma](corpus/ficha.md)

## Verificar la migración

El modelo, las tres galerías y los extras de Laboratorios permanecen en `app-kmp/androidApp/src/debug/assets/reconocimiento/`. Sus huellas permiten verificar que se conservaron los bytes del origen publicado. `app-kmp/.gitattributes` protege los saltos de línea de las galerías de esa carpeta; si se mueven, la regla debe moverse con ellas. Los archivos que usa Android son vectores, configuración y datos cartográficos del edificio. Las fotos, consultas individuales, rutas de archivos, claves, correspondencias y cachés privadas quedan fuera del repositorio. [Huellas y tamaños](comparacion_corpus/artefactos_escom.json)

Con Python 3.12, desde la raíz del repositorio:

```powershell
python -m pip install -r entrenamiento/comparacion_corpus/requirements-numericos.txt
python -m unittest discover -s entrenamiento/comparacion_corpus/pruebas -v
```

Las pruebas comprueban la identidad de los artefactos, la puntuación por foto, la separación de grupos y la calibración. Utilizan vectores sintéticos para comprobar la lógica y no necesitan TensorFlow ni fotos.

## Repetir el cálculo con un corpus autorizado

`modelo/` conserva el procedimiento local de ESCOM para revisar y etiquetar fotos, calcular referencias y reproducir la galería base con el extractor congelado. Haz el trabajo en un directorio privado fuera del repositorio. Copia allí `modelo/` y conserva `corpus.csv`, `etiquetas_revisadas.csv` y las imágenes con el esquema de la corrida original. Coloca el extractor y el JSON original en `modelo/exportado/` usando `escom_embeddings.tflite` y `escom_galeria.json` del directorio de recursos Android.

Instala las dependencias de `modelo/requirements.txt` en un entorno de Python 3.12. Desde esa copia privada, con el extractor y las fotos autorizadas:

```powershell
python modelo/reentrenar_letras.py --fotos adicionales/letras_escom --umbral 0.80
$salonesIpn = 'C:\ruta\Salones-IPN'
$corrida = Get-Content -Raw modelo/ULTIMA_CORRIDA_LETRAS.txt
python modelo/angulos_laboratorios.py $corrida --rutas "$salonesIpn\campus-escom\rutas.json"
```

Los artefactos de la corrida quedan en `modelo/corridas/<corrida>/exportado/`. Revisa la evidencia, la correspondencia con destinos y la huella del extractor antes de proponer que alguno reemplace a la galería predeterminada.

Para evaluar nuevas variantes, `comparacion_corpus/herramientas/features_galerias.py` extrae referencias del modelo vigente y valida su huella. `scorers_offline.py` puntúa por foto, ajusta transformaciones con referencias de entrenamiento y calibra el rechazo con particiones internas. `comparacion_corpus/anidada/herramientas/objetivo_anidado.py` conserva la selección de receta y umbrales. Los insumos privados y el controlador congelado de la corrida de dos campus pertenecen a la evaluación original. Para reproducirla exactamente, consulta el [procedimiento de origen](https://github.com/gabrielhuav/navegacion-uam-equipo-00/blob/be57da299208cd365de152937f0089ee619a7092/entrenamiento/comparacion_corpus/README.md).

[Plan de captura de terreno](instrucciones-toma-2.md)

[Planteles IPN: método, código y estado](planteles/README.md)
