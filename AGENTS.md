# Instrucciones para trabajar en Academia Azure

## Estado actual

El MVP fue aprobado con la condición de completar el roadmap con fuentes oficiales. Las matrices de AZ-900 y AZ-104 ya relacionan las 139 viñetas de objetivos con teoría oficial. Las dos rutas están publicadas. Para comprobar cambios, ejecutar `npm test`, `npm run build` y el recorrido afectado en Docker. [Arquitectura](ARCHITECTURE.md)

El alcance activo abarca exclusivamente AZ-900 y AZ-104. Dedicar la investigación, la autoría, los simuladores y las evaluaciones de esta etapa a objetivos de estas dos rutas. La investigación de las demás certificaciones queda archivada hasta que el responsable decida retomarla.

## Autoría del contenido

AZ-900 tiene once módulos y AZ-104 tiene quince. Al actualizar sus temarios, contrastar cada identificador de la matriz con la sección del aula, su caso práctico y las preguntas de módulo y simulacro. Mantener las claves históricas de los intentos y verificar la selección de los tres dominios de AZ-900 y los cinco de AZ-104. [Matriz AZ-900](docs/teoria/AZ-900.md) · [Matriz AZ-104](docs/teoria/AZ-104.md)

- Estructurar cada módulo de todas las certificaciones con teoría ilustrada, práctica guiada, reto autónomo y evaluación explicada. Repartir una explicación extensa en varias clases y mantener todos los detalles que cambien la respuesta a un caso.
- En cada clase teórica, elegir una imagen que permita interpretar una relación, seguir un procedimiento o predecir un resultado. Incluir rótulos en español, texto alternativo y, en diagramas complejos, una explicación equivalente. Verificar el comportamiento representado, la procedencia, la legibilidad móvil y los dos temas.
- Para cada pregunta interna, enlazar la sección de clase donde se enseñan los conocimientos necesarios para resolverla y explicar sus distractores. Incluir prerrequisitos, diferencias entre opciones similares, permisos, valores por defecto, límites o excepciones cuando afecten la decisión. Registrar la fuente oficial de cada detalle.
- Escribir en español. Presentar primero una tarea de administración y aclarar los términos técnicos al introducirlos. Conservar los nombres oficiales de servicios, cmdlets, argumentos, identificadores y códigos de error.
- Asociar cada unidad con una habilidad, su fuente oficial, la fecha de consulta, los prerrequisitos, una tarea observable y una explicación de los errores frecuentes. Registrar el objetivo y la revisión del temario que le corresponde.
- Distinguir lectura, respuesta teórica, práctica con pistas y resolución autónoma en las evidencias de aprendizaje. Formular preguntas originales y explicar cada opción.
- Verificar sintaxis, permisos, ámbito y efecto de los ejemplos contra documentación oficial. En simulación, documentar las operaciones y simplificaciones admitidas. Entra ID, Azure RBAC y los permisos de datos son conceptos distintos.
- Antes de importar contenido, registrar autor, revisión, ruta del archivo, licencia y cambios. Conservar avisos exigidos, comprobar material de terceros y mantener identificable cada adaptación. Para proyectos sin permiso explícito, usar enlaces como referencia y producir una implementación y materiales propios.

## Desarrollo después de la aprobación

- Mantener el contenido declarativo separado del motor, los adaptadores de entrada y la interfaz. Portal, CLI y PowerShell deben usar las mismas operaciones de dominio. Resolver permisos dentro del motor en cada operación.
- Las terminales interpretan un conjunto documentado de comandos. Los argumentos de los estudiantes son datos para el simulador. Toda práctica local debe poder completarse sin credenciales de Azure.
- Evaluar el estado y el acceso efectivo. Aceptar caminos equivalentes. Para un incidente, pedir una comprobación posterior que demuestre la reparación y conserve las restricciones del caso.
- Probar una solución válida, una solución insuficiente y una que conceda permisos excesivos en cada laboratorio de acceso. Comprobar aislamiento por intento, reintentos y persistencia tras reinicio. Revisar el recorrido en escritorio y móvil, ambos temas, teclado y lector de pantalla.
- Un cambio de versión del contenido conservará el historial del alumno y la revisión usada por cada intento. Documentar migraciones y verificar la restauración de una copia antes de cambiar datos existentes.

## Revisión de fuentes

Una pregunta publicada conserva su identificador, el orden de opciones y la clave. Para cambiarla, copiar la versión íntegra al archivo histórico de preguntas e incorporar la nueva revisión con otro identificador a la selección activa. Los intentos consultan las claves que guardaron al comenzar. Comprobar la reanudación de un intento anterior y su corrección antes de publicar. [Piloto de redes](docs/teoria/PILOTO-REDES-AZ-104.md)

Usar Microsoft Learn como fuente primaria de comportamiento y la guía oficial como referencia de cobertura. En GitHub fijar el commit y enlazar al archivo que sustenta cada afirmación. Distinguir una capacidad vista en código, una declarada por el autor y una verificada en ejecución. Registrar limitaciones con suficiente precisión para que otro colaborador pueda repetir la comprobación.
