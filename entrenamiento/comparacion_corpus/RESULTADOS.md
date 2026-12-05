# Comparación del reconocimiento en ESCOM

La evaluación retrospectiva original del **16 de noviembre de 2026** comparó tres opciones sobre **74 fotos humanas únicas agrupadas en 16 grupos**. El subconjunto histórico de 42 fotos se solapa con esas 74 consultas. Clasificar significa elegir la mejor clase antes de aplicar el rechazo. Una aceptación se cuenta después de aplicar el umbral y el margen.

| Conjunto | Galería | Clasificaciones correctas | Aceptadas correctas | Aceptadas incorrectas | Rechazadas |
| --- | --- | ---: | ---: | ---: | ---: |
| Humano de ESCOM, 74 fotos | Actual | 30 | 18 | 5 | 51 |
| Humano de ESCOM, 74 fotos | Maestro | 40 | 14 | 3 | 57 |
| Humano de ESCOM, 74 fotos | Combinada | 45 | 19 | 4 | 51 |
| Subconjunto histórico, 42 fotos | Actual | 28 | 17 | 3 | 22 |
| Subconjunto histórico, 42 fotos | Maestro | 26 | 14 | 3 | 25 |
| Subconjunto histórico, 42 fotos | Combinada | 31 | 18 | 2 | 22 |

La evaluación deja el grupo final fuera de las referencias y del ajuste. Una segunda separación por grupos elige internamente receta y umbrales. Se compararon 29 recetas, con un control exacto y un maestro fijo. Las tres vistas de una foto pueden agruparse al puntuar para que la misma foto ocupe una sola plaza. Las referencias de procedencia web y las heredadas sin confirmar se usan como referencias cuando la política lo permite. Las etiquetas de las consultas son humanas.

| Galería que lleva la app | Referencias | Comparación | Confirmación |
| --- | ---: | --- | --- |
| Actual | Galería original | Media de los tres mejores prototipos | Umbrales heredados |
| Maestro confirmado | 74 fotos y 222 vistas | Media de los tres mejores prototipos | Clases habilitadas con destino |
| Combinado experimental | 138 fotos y 414 vistas | Dos mejores fotos, centrado, cupo de adiciones | Laboratorios |

El Combinado produjo una aceptación correcta adicional y una incorrecta menos en la cohorte nativa respecto de Actual. Todavía no hay aceptación correcta de **Edificio 5** con ninguna variante en sus nueve consultas humanas. Actual sigue siendo la opción predeterminada.

## Alcance de las cifras

Los datos y errores ya se habían examinado. Esta evidencia es una validación interna retrospectiva. Sus cifras evalúan el procedimiento de selección, con una receta que puede cambiar por grupo. La galería final de Android se ajustó con todos los datos bajo la misma regla y necesita su propia evaluación independiente. Falta validar el voto temporal y la cámara con fotos y recorridos nuevos en el campus.

El informe de Salones IPN extrae sólo los agregados y las políticas de ESCOM del registro anterior. Conserva la huella del documento completo en la procedencia y no recalcula las métricas. [Resultados numéricos de ESCOM](resultados_escom.json) · [Informe original del 16 de noviembre](https://github.com/gabrielhuav/navegacion-uam-equipo-00/blob/be57da299208cd365de152937f0089ee619a7092/entrenamiento/comparacion_corpus/RESULTADOS.md)
