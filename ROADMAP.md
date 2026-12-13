# Roadmap de Academia Azure

## Alcance aprobado

El responsable aprobó el MVP con la condición de disponer de un roadmap completo con fuentes oficiales. La matriz identifica cada viñeta de ambas guías, su teoría y el resultado esperado. La implementación empieza por fundamentos, identidad y control de acceso. El MVP cubre una selección inicial de clases. [AZ-900 · 57 objetivos](docs/teoria/AZ-900.md) · [AZ-104 · 82 objetivos](docs/teoria/AZ-104.md)

## Hitos y criterios de salida

La versión 0.1.0 entrega las cuatro clases ilustradas del MVP, las prácticas de fundamentos y los tres laboratorios de administración. Se comprobó en Chrome que el alumno puede detectar un permiso excesivo, resolver el incidente y reanudar una evaluación. El reinicio de los servicios conservó la práctica, las respuestas y el plazo original. La entrega posterior priorizó AZ-900 a pedido del responsable y publicó los once módulos con sus evaluaciones. La versión 0.3.0 entrega los quince módulos de AZ-104, su simulacro integral y cuatro laboratorios locales con sondas. El prototipo Azurite y la ampliación de operaciones compartidas entre terminales siguen como mejoras del simulador.

| Hito | Entrega | Cómo se acepta |
|---|---|---|
| 0 · Investigación y propuesta | Auditoría reproducible, decisión de reutilización y alcance inicial | El responsable aprueba el recorrido, el subconjunto de servicios y los criterios de éxito. |
| 1 · Primera tarea completa | Desde una lección, abrir el laboratorio, crear un grupo de recursos por portal, consultarlo por CLI y PowerShell y recibir evaluación | Las tres interfaces muestran el mismo identificador. Reintentar la solicitud conserva un único recurso. El reinicio de los servicios conserva el intento. |
| 2 · MVP de AZ-900 y AZ-104 | Dos lecciones de fundamentos y dos de administración, tres laboratorios, dos temas, perfil, prueba de módulo y miniensayo cronometrado | Un principiante completa el caso guiado y resuelve una variante autónoma. La rúbrica detecta permisos excesivos, muestra qué ámbito revisar y conserva la evidencia para el plan de estudio. |
| 3 · Administración de recursos | Almacenamiento, cómputo y redes. Prototipo acotado de Azurite para Blob. Ejemplos de plantillas ARM y Bicep con operaciones explícitamente soportadas | Cada flujo soportado dispone de solución, error reproducible y prueba de equivalencia entre las interfaces aplicables. Un caso de red exige comprobar la conectividad después de corregir la causa. |
| 4 · Operación e incidentes | Monitorización, alertas, copias, recuperación y práctica integrada entre dominios | El estudiante usa señales de diagnóstico, aplica una corrección y verifica el servicio o los datos restaurados. Se comprueban las restricciones de acceso y los efectos secundarios del caso. |
| 5 · Ruta completa AZ-104 | Mapa del temario por objetivo, evaluación por módulo, banco editorial original, simulacros integrales y plan de estudio | Cobertura revisada objetivo por objetivo contra la guía vigente. Los escenarios transversales exigen solución autónoma. Cada pregunta enlaza con su habilidad y fuente. Se prueban temporizador, reanudación y explicaciones. |
| 6 · Ruta completa AZ-900 · entregada | Completar las once familias de fundamentos, con prácticas de decisión, teoría ilustrada y simulacro propio | Cada objetivo de los tres dominios se aprende, se practica y se evalúa. El informe acredita los resultados de AZ-900 por separado. |

## Cobertura de las dos rutas activas

**AZ-900** abre el recorrido del alumno con conceptos de nube, arquitectura y servicios, y administración y gobernanza. Cada familia ya tiene una práctica propuesta en el [plan curricular](docs/PLAN-CURRICULAR.md). La matriz de AZ-900 enlaza con cada sección del curso publicado.

**AZ-104** cubre los cinco dominios con un caso guiado por cada uno de sus 82 objetivos, quince talleres, quince retos y un banco de simulacro de 97 preguntas. **AZ-900** cubre los tres dominios con un caso guiado por cada uno de sus 57 objetivos, once talleres y retos y 69 preguntas de simulacro.

Desde la revisión 8, cada uno de los 139 objetivos dispone de dos preguntas para la lectura y el final del tema. El perfil reserva una para cada uso y guarda la primera respuesta de lectura por separado. Los intentos anteriores conservan sus identificadores y su corrección. Las cuatro páginas introductorias sortean sus preguntas de la clase con la misma separación.

El temario oficial consultado el 9 de diciembre de 2026 identifica los objetivos vigentes desde el 17 de abril de 2026. La tabla organiza los cinco dominios para planificación. Cada objetivo ya tiene un identificador, un resultado esperado y una lectura oficial en la matriz fechada. Cada fila abre la clase local con su caso práctico. Las preguntas remiten a esa sección mediante el mismo identificador. [Guía oficial de AZ-104](https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/az-104)

| Dominio y peso oficial | Contenidos del curso | Ejemplo de evidencia práctica |
|---|---|---|
| Identidades y gobernanza · 20–25 % | Usuarios y grupos de Entra, acceso a recursos, suscripciones y gobernanza | Delegar lectura al grupo correcto en el menor ámbito suficiente y comprobar la herencia. |
| Almacenamiento · 15–20 % | Acceso, cuentas, Azure Files y Blob Storage | Recuperar un blob y justificar la configuración que permitió restaurarlo. |
| Cómputo · 20–25 % | ARM y Bicep, máquinas virtuales, contenedores y App Service | Interpretar una plantilla, desplegar un cambio y comprobar el estado del servicio. |
| Redes virtuales · 15–20 % | Redes y subredes, acceso seguro, resolución de nombres y balanceo | Localizar una regla de red que impide el acceso previsto y demostrar que sigue bloqueado el tráfico ajeno al caso. |
| Supervisión y mantenimiento · 10–15 % | Monitorización, copia de seguridad y recuperación | Interpretar una alerta, elegir un punto de recuperación y comprobar el resultado. |

El miniensayo repasa las clases introductorias. El simulacro AZ-104 selecciona 9, 7, 10, 8 y 6 preguntas por dominio, respectivamente. Cada dominio aporta dos preguntas de selección múltiple. Al reanudar, se conservan selección, respuestas y vencimiento. El informe explica cada opción y enlaza la clase de repaso.

## Criterio de cobertura por módulo

La revisión 9 renueva los 69 casos de AZ-900. Los simulacros de ambas rutas priorizan las preguntas menos usadas por tipo y dominio. El diagnóstico de entrada de AZ-104 orienta el repaso de fundamentos. La comprobación de cierre reserva un caso por dominio fuera del banco de simulacros. [Resultados de la revisión de AZ-900](docs/teoria/SIMULACRO-AZ-900.md)

El simulacro AZ-104 tiene sus 97 casos revisados. La revisión 7 incorpora 20 de almacenamiento y 16 de supervisión y mantenimiento, que se suman a los 16 de redes, 18 de identidad y gobernanza y 27 de cómputo. Los intentos iniciados conservan las preguntas de su revisión. La calibración con alumnos sigue pendiente. [Cobertura de los cinco dominios, medición y fuentes](docs/teoria/SIMULACRO-AZ-104.md)

Para publicar un módulo, cada objetivo y subobjetivo de su alcance deberá tener una fila en la matriz editorial que enlace la fuente oficial fechada, la sección de teoría ilustrada, una tarea práctica y una evaluación con explicación. Una misma actividad podrá cubrir varios subobjetivos si permite observar cada resultado por separado. Para un objetivo conceptual, la práctica puede consistir en interpretar un diagrama, elegir una configuración y justificar la decisión.

Antes de publicar cualquiera de las dos rutas completas, se cotejará su matriz con la guía oficial vigente de ese examen. El criterio de salida es **100 % de los objetivos y subobjetivos publicados vinculados y revisados**, además de una revisión inversa del banco para encontrar preguntas que exijan conocimientos todavía sin enseñar. Se registrarán los temas relacionados que surjan de la documentación oficial, junto con límites, excepciones y casos de decisión. Microsoft indica que sus objetivos ilustran las habilidades medidas y que el examen puede incluir temas relacionados. Ante una actualización se identificará qué clases, imágenes, prácticas y preguntas requieren revisión. [Guía oficial de AZ-104](https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/az-104)

## Prueba de aceptación del MVP

1. Un estudiante nuevo abre la academia en español y completa las cuatro clases teóricas ilustradas sin configurar una cuenta de Azure. Antes de operar, usa el diagrama de ámbitos para predecir el acceso de un usuario a dos recursos. Después contrasta la predicción con el resultado de la clase práctica.
2. En el caso guiado crea un grupo de seguridad y revisa sus miembros en el portal de Entra simulado. Consulta el grupo de recursos en CLI y PowerShell. Identidades de directorio y roles sobre recursos conservan ámbitos distintos.
3. En el reto independiente asigna lectura al grupo en el ámbito solicitado. El corrector acepta el portal o la terminal admitida y verifica acceso efectivo mediante un miembro del grupo. Una asignación de Contributor o una asignación a nivel de suscripción falla los controles de mínimo privilegio.
4. En el incidente identifica por qué un usuario recibe acceso denegado, repara la configuración y prueba el acceso con la identidad afectada. El informe muestra la evidencia del antes y el después. Las pistas usadas quedan registradas.
5. Comprueba que resolver la pregunta conceptual de AZ-900 registra evidencia de fundamentos y que la tarea de delegación registra evidencia de AZ-104. Interrumpe la práctica y un miniensayo, reinicia Compose y retoma el estado persistido. Otro intento conserva su propio escenario. El informe distingue aciertos, errores y habilidades pendientes y justifica la próxima actividad.
6. Repite el recorrido crítico con teclado y en una pantalla móvil, cambia de tema y recupera el foco al cerrar el panel del recurso. Se verifica la instalación desde Windows y WSL2.
7. Revisa en ambos temas la lección, el laboratorio y la devolución a 360 y 1280 píxeles de ancho. Puede leer los rótulos o ampliar el diagrama, identificar al usuario activo y encontrar la siguiente acción. Para la presentación en GitHub se seleccionarán capturas de este mismo recorrido tomadas de la versión entregada e identificadas con su versión.

## Azure Storage · revisión 12 entregada

La [práctica guiada de AZ-900 y los dos casos de AZ-104](docs/SIMULADOR-STORAGE.md) incorporan las operaciones de cuenta, Blob Storage, Azure Files, permisos, SAS y recuperación al motor del portal y las terminales. Se mantienen los 139 objetivos y las claves de preguntas anteriores. El uso de Azurite sigue como opción de investigación independiente.

## Próxima validación con estudiantes

La [auditoría de la versión candidata](docs/AUDITORIA-R12.md) reúne las comprobaciones técnicas. Antes de declarar estable la versión 1.0.0, realizar la [prueba piloto de cinco sesiones](docs/PILOTO.md), corregir los bloqueos reproducibles y repetir los recorridos afectados.

- La [revisión editorial de los 139 objetivos](docs/teoria/AUDITORIA-PEDAGOGICA.md) relaciona teoría, caso y preguntas con una decisión concreta. El próximo paso es contrastar con docentes y estudiantes cuáles de esas explicaciones permiten descartar las alternativas sin pistas.
- Observar una primera sesión de principiantes de AZ-900 y otra de estudiantes de AZ-104. Registrar bloqueos, uso de pistas y si pueden justificar la solución de un caso reservado. Separar las respuestas a casos nuevos de los aciertos por repetición.
- Probar el recorrido de lectura, terminal, evaluación y traslado de historial en un celular físico y con lector de pantalla. Los controles automáticos de accesibilidad cubren una parte del recorrido.
- Ampliar los casos de cierre y estudiar su dificultad con datos voluntarios y anónimos. Una pregunta por dominio es una señal de repaso demasiado limitada para acreditar dominio profesional.
