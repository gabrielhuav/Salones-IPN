# Separación de Salones UAM y Salones IPN

## Base comprobada

El PR #23 de Salones UAM se integró en `main` mediante el commit `be57da299208cd365de152937f0089ee619a7092`. Su árbol `7c4372dd0751af63f3e50bfbf5665899dd3dca0d` coincide con el último commit de la rama del PR, `56a061b58b4912b3ac8667582c6a1d43b6ab0703`. Ésa es la procedencia de los mapas y la lógica de navegación del repositorio nuevo.

## Primera entrega en Salones IPN

Crear el repositorio `gabrielhuav/Salones-IPN` y publicar sus fuentes. Verificar el modelo con y sin marca, los dos PNG, las rutas y la georreferencia de ESCOM frente a la base. Abrir los ocho visores web, ejecutar el comprobador de ESCOM y verificar las compilaciones móviles que ofrece CI. La ficha de la tienda y la versión de producción de Salones UAM siguen su propio proceso de actualización.

## PR posterior en Salones UAM

Abrirlo desde el `main` vigente después de comprobar el traslado en GitHub. El PR retira de la app los recursos y las rutas exclusivos del IPN y enlaza la memoria compartida desde la documentación de Salones UAM. El historial del PR #23 y sus binarios ya publicados siguen siendo el registro de esa entrega.

| Área | Qué revisar al separar |
| --- | --- |
| Cartografía y docs | Retirar ocho carpetas IPN, el selector web IPN y su comprobador específico. Dividir comparativas, capturas e inventarios mixtos para que UAM conserve sus 500 zonas. Enlazar los registros del IPN en el repositorio nuevo. |
| Apps | Retirar ESCOM del selector, el empaquetado y las ramas de cámaras o rutas. Conservar los cinco planteles UAM, sus IDs, las preferencias guardadas, la selección de tema y el modo Día/Noche. |
| Reconocimiento | Retirar las galerías y recursos exclusivos de ESCOM. El extractor `escom_embeddings.tflite` también lo usa Azcapotzalco. Conservar sus bytes y referencias activas y las tres galerías UAM. |
| Producción | Conservar el paquete `ovh.gabrielhuav.salones`, el registro de producción 0.6.0 (11), la política de privacidad publicada y las credenciales fuera de Git. |
| Pruebas | Mantener el contrato del plano y la red de Azcapotzalco, el verificador de las cinco UAM, y las pruebas KMP y Flutter. Confirmar que el APK sólo empaca las cinco sedes UAM. |

Datos iniciales de control: la red de ESCOM contiene 173 nodos, 233 tramos y 19 destinos. La red de Azcapotzalco del `main` de partida contiene 129 nodos, 136 tramos y 109 destinos.
