# Contexto para construir un campus

Esta guía documenta el método que comparten Salones UAM y Salones IPN. Parte de la construcción de ESCOM y se puede aplicar a otra escuela con fuentes y escalas propias.

## Orden de lectura

1. [Memoria compartida](../../MEMORIA_COMPARTIDA.md) y [reglas del repositorio](../../AGENTS.md).
2. [Método de construcción](METODO_CONSTRUCCION.md) para las fuentes, el modelo, la georreferencia y las exportaciones.
3. [Ficha del nuevo campus](DATOS_DEL_NUEVO_CAMPUS.md) para registrar ubicación, fuentes, dimensiones, pruebas y pendientes.
4. [Mapa de ESCOM](../../campus-escom/README.md) y [fuentes de ESCOM](../../campus-escom/FUENTES.md) como ejemplo de referencia.

## Cómo ubicar el ejemplo

- El código canónico de ESCOM está en `campus-escom/` y su slug móvil es `escom`.
- El [visor autónomo](../../campus-escom/Visor_ESCOM_autonomo.html) se puede abrir desde un clon local. Para editar, ejecuta `node server.mjs` dentro de la carpeta del campus.
- Salones IPN y Salones UAM se desarrollan en repositorios independientes. Antes de editar, comprobar rama, commit y estado del checkout. El [documento de separación](../../docs/SEPARACION_SALONES_UAM_IPN.md) registra la procedencia de la copia.

## Acuerdos de diseño

- Construir una maqueta 3D reutilizable que genere un plano consistente con la vista del modelo. Las fotografías y planos sirven para respaldar la geometría.
- Usar IDs estables y una carpeta por plantel. Mantener las herramientas de edición separadas del recorrido normal del usuario.
- Conservar variantes con y sin marca de agua y verificar el respaldo antes de cambiar una versión aceptada.
- Distinguir posiciones y medidas documentadas de aproximaciones geométricas. Registrar los puntos que necesiten inspección de campo.
- Dejar en la memoria los cambios comunes de navegación, reconocimiento o diseño. Guardar las decisiones propias de la escuela en su carpeta.
