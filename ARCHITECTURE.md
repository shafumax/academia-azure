# Arquitectura y decisiones de reutilización

Propuesta del 6 de diciembre de 2026. La decisión central es construir un motor de simulación propio, compartirlo entre tres interfaces y adaptar material con licencia comprobada. El valor educativo depende de que una acción tenga consecuencias que el estudiante pueda observar desde otra herramienta.

## Auditoría de los cinco repositorios

La revisión del 7 de diciembre de 2026 recoge las correcciones técnicas que deberán usar el simulador, las clases y los distractores de examen. El inventario detalla la adaptación de las 14 guías oficiales y la selección de componentes por licencia. [Decisiones de reutilización](docs/REUTILIZACION.md)

Se inspeccionaron árboles Git, licencias, manifiestos y archivos de implementación en revisiones fijas. Los enlaces apuntan a esas revisiones. Para los dos proyectos con capturas se revisaron imágenes del propio repositorio. Los juicios de mantenibilidad se basan en inspección estática. Las suites de terceros y los despliegues en Azure quedan fuera de las comprobaciones ejecutadas.

| Proyecto | Superficie de práctica comprobada | Cómo evalúa | Uso propuesto |
|---|---|---|---|
| Azure Lab | Portal, Entra ID, Bash y subconjunto de Azure CLI sobre una nube simulada | Consulta estado, historial de acciones y archivos | Referencia de interacción y de coherencia entre clientes |
| Stratus | Simuladores específicos por concepto, guías e incidentes | Motor de preguntas, simulacros y estimación de preparación. El alumno marca las tareas de laboratorio | Referencia pedagógica para relacionar cada actividad con habilidades |
| MicrosoftLearning AZ-104 | Guiones para operar en Azure y archivos de despliegue | Comprobaciones descritas por el instructor para cada tarea | Adaptar laboratorios seleccionados y sus objetivos |
| AzureCertPrep | Retos en Azure y componentes interactivos dentro de las lecciones | Preguntas corregidas y listas de comprobación manual | Adaptar retos y evaluar los componentes por separado |
| AZ104Exam | Interfaz de examen y revisión de respuestas | Cronómetro, puntuación, explicaciones y repaso | Referencia para el recorrido del candidato |

### Azure Lab · SalmeronDevZone

React, TypeScript y Vite presentan los paneles del portal. El pequeño servidor Node y Compose complementan la persistencia del navegador con un volumen local. El formulario de alta de usuarios de Entra construye la operación de CLI que se envía al simulador. La consola incluye interpretación Bash y un registro de comandos `az`. El autor indica expresamente que PowerShell queda fuera de cobertura. [Panel de Entra](https://github.com/SalmeronDevZone/azure-lab/blob/9c8e65c3337e58e83041f5652e34d376c7aefbc7/src/ui/portal/Entra.tsx) · [Entrada de CLI](https://github.com/SalmeronDevZone/azure-lab/blob/9c8e65c3337e58e83041f5652e34d376c7aefbc7/src/shell/az/index.ts) · [Despliegue](https://github.com/SalmeronDevZone/azure-lab/blob/9c8e65c3337e58e83041f5652e34d376c7aefbc7/docker-compose.yml) · [Alcance documentado](https://github.com/SalmeronDevZone/azure-lab/blob/9c8e65c3337e58e83041f5652e34d376c7aefbc7/README.md)

Contamos 13 niveles registrados y 47 identificadores de ejercicios. La captura de laboratorio muestra la tarea actual y el estado de cada paso mientras el estudiante trabaja en el portal. El corrector permite tanto consultar el estado final como buscar comandos en el historial. Esto último sirve para enseñar una herramienta concreta, pero puede penalizar una solución equivalente. Hay una prueba que ejecuta soluciones de referencia contra la consola simulada. [Registro de niveles](https://github.com/SalmeronDevZone/azure-lab/blob/9c8e65c3337e58e83041f5652e34d376c7aefbc7/src/ui/academy/content/index.ts) · [Reglas](https://github.com/SalmeronDevZone/azure-lab/blob/9c8e65c3337e58e83041f5652e34d376c7aefbc7/src/ui/academy/checks.ts) · [Pruebas de laboratorios](https://github.com/SalmeronDevZone/azure-lab/blob/9c8e65c3337e58e83041f5652e34d376c7aefbc7/tests/academy.test.ts) · [Interfaz](https://github.com/SalmeronDevZone/azure-lab/blob/9c8e65c3337e58e83041f5652e34d376c7aefbc7/docs/capturas/laboratorio.png)

**Reutilización.** En el árbol y el manifiesto revisados no se identificó una licencia de distribución del proyecto. Mantendremos como referencia el comportamiento observable. El nuevo motor, el texto y el diseño tendrán autoría propia. [Árbol auditado](https://github.com/SalmeronDevZone/azure-lab/tree/9c8e65c3337e58e83041f5652e34d376c7aefbc7) · [Manifiesto](https://github.com/SalmeronDevZone/azure-lab/blob/9c8e65c3337e58e83041f5652e34d376c7aefbc7/package.json)

### Stratus · techysuman27/AZ-104-prep

Aplicación React, TypeScript y Vite con contenido tipado, Zustand para el progreso y motores independientes para corregir y estimar dominio. Se contaron 20 entradas de simulador. RBAC, rutas, NSG y protección de blobs tienen componentes especializados. La pantalla de laboratorio permite marcar cada tarea manualmente. En las entradas inspeccionadas no se identificó un portal general ni un intérprete compartido de Azure CLI o PowerShell. [Registro de simuladores](https://github.com/techysuman27/AZ-104-prep/blob/91d0c611e21b9eb91717bb8df599bb18a1d09a94/src/components/interactive/registry.tsx) · [Tareas de laboratorio](https://github.com/techysuman27/AZ-104-prep/blob/91d0c611e21b9eb91717bb8df599bb18a1d09a94/src/features/labs/LabPage.tsx) · [Progreso](https://github.com/techysuman27/AZ-104-prep/blob/91d0c611e21b9eb91717bb8df599bb18a1d09a94/src/store/learner.ts)

La pantalla de lección coloca la habilidad evaluada junto a la explicación y permite navegar por secciones. El motor combina intentos, retención, cobertura y simulacros. Sus pesos representan decisiones del autor. La separación entre contenido, cálculo y presentación facilita auditar esas decisiones, y hay pruebas de integridad del catálogo. Para nuestra academia interesa registrar la evidencia concreta que sustenta cada recomendación. [Lección](https://github.com/techysuman27/AZ-104-prep/blob/91d0c611e21b9eb91717bb8df599bb18a1d09a94/docs/screenshots/lesson.png) · [Cálculo](https://github.com/techysuman27/AZ-104-prep/blob/91d0c611e21b9eb91717bb8df599bb18a1d09a94/src/engine/readiness.ts) · [Integridad](https://github.com/techysuman27/AZ-104-prep/blob/91d0c611e21b9eb91717bb8df599bb18a1d09a94/src/content/__tests__/content.test.ts)

**Reutilización.** Sin licencia explícita localizada en la revisión. Usaremos la relación objetivo–actividad como referencia de diseño. Redactaremos las lecciones, las preguntas y los criterios de dominio. [Árbol auditado](https://github.com/techysuman27/AZ-104-prep/tree/91d0c611e21b9eb91717bb8df599bb18a1d09a94) · [Manifiesto](https://github.com/techysuman27/AZ-104-prep/blob/91d0c611e21b9eb91717bb8df599bb18a1d09a94/package.json)

### MicrosoftLearning · AZ-104-MicrosoftAzureAdministrator

Sitio documental con 14 guías Markdown de laboratorio, demostraciones y archivos ARM/Bicep, entre otros recursos. Los guiones recorren tareas reales de administración en el portal y las herramientas de Azure. El README enlaza además simulaciones alojadas en un sitio externo. La revisión del repositorio no acredita disponibilidad, código reutilizable ni licencia de ese visor externo. El sitio de instrucciones carece de un corrector local de estado identificado. [Guía del repositorio](https://github.com/MicrosoftLearning/AZ-104-MicrosoftAzureAdministrator/blob/d3563e43be03d2d799b6c969a95164572eea389e/readme.md) · [Laboratorio de redes](https://github.com/MicrosoftLearning/AZ-104-MicrosoftAzureAdministrator/blob/d3563e43be03d2d799b6c969a95164572eea389e/Instructions/Labs/LAB_04-Implement_Virtual_Networking.md) · [Ejemplo Bicep](https://github.com/MicrosoftLearning/AZ-104-MicrosoftAzureAdministrator/blob/d3563e43be03d2d799b6c969a95164572eea389e/Allfiles/Labs/03/azuredeploydisk.bicep)

La separación entre guion y plantilla permite convertir un ejercicio en estado inicial, acciones permitidas y evidencia de éxito. La estructura conserva prerrequisitos y secuencia, aunque las referencias visuales al portal requieren revisión periódica. **MIT**, con aviso de Sidney Andrews (2019). Candidato para adaptar guiones incluidos y plantillas, con aviso y procedencia. Revisar por separado capturas, marcas y materiales externos. [Licencia exacta](https://github.com/MicrosoftLearning/AZ-104-MicrosoftAzureAdministrator/blob/d3563e43be03d2d799b6c969a95164572eea389e/LICENSE)

### AzureCertPrep · azurecertprep.github.io

Docusaurus, MDX, React y Mermaid componen un sitio de retos por certificación. Se contaron 28 archivos de reto bajo AZ-104. Hay una matriz de objetivos, un recorrido integrador y guías de preparación del entorno. El reto de Entra pide operar en Azure. Las preguntas de comprobación comparan respuestas en React. La lista de éxitos utiliza casillas manuales. La estructura localizada incluye portugués brasileño. La adaptación española necesita edición técnica y lingüística. [Matriz](https://github.com/azurecertprep/azurecertprep.github.io/blob/2f4679ed5da5fc81b10aab7557d3c79b0abf14dd/docs/az-104/coverage-matrix.md) · [Reto](https://github.com/azurecertprep/azurecertprep.github.io/blob/2f4679ed5da5fc81b10aab7557d3c79b0abf14dd/docs/az-104/01-identity/challenge-01.md) · [Preguntas](https://github.com/azurecertprep/azurecertprep.github.io/blob/2f4679ed5da5fc81b10aab7557d3c79b0abf14dd/src/components/KnowledgeCheck/index.js) · [Lista manual](https://github.com/azurecertprep/azurecertprep.github.io/blob/2f4679ed5da5fc81b10aab7557d3c79b0abf14dd/src/components/SuccessChecklist/index.js)

Su ventaja es la edición independiente de retos y componentes. El control de la lista inspeccionada usa un elemento de lista con manejador de clic. Una adaptación debe usar controles semánticos operables por teclado. No identificamos un motor local de portal, CLI o PowerShell en esta revisión. **MIT**, Ricardo Martins (2025). Candidatos a adaptación con aviso: una selección de retos y la estructura del cuestionario. El nuevo corrector obtendrá su evidencia del simulador. [Licencia](https://github.com/azurecertprep/azurecertprep.github.io/blob/2f4679ed5da5fc81b10aab7557d3c79b0abf14dd/LICENSE) · [Arquitectura del sitio](https://github.com/azurecertprep/azurecertprep.github.io/blob/2f4679ed5da5fc81b10aab7557d3c79b0abf14dd/package.json)

### ChrisMunnPS · AZ104Exam

Aplicación estática HTML, CSS y JavaScript. Configuración, banco de preguntas y diagramas se distribuyen en archivos separados. La interfaz permite seleccionar dominio, revisar preguntas marcadas, controlar el tiempo y recuperar una sesión desde el navegador. Verifiqué mediante lectura estructurada del banco que contiene 214 preguntas con identificadores únicos y que cada letra declarada como respuesta figura entre las opciones correspondientes. Esa prueba acredita integridad estructural. La exactitud de cada respuesta requeriría revisión editorial. [Configuración](https://github.com/ChrisMunnPS/AZ104Exam/blob/965c57f4f30c78baeaf0efa06e7ea8eaa9bfbd51/exam.config.js) · [Interfaz y corrección](https://github.com/ChrisMunnPS/AZ104Exam/blob/965c57f4f30c78baeaf0efa06e7ea8eaa9bfbd51/app.js) · [Banco verificado](https://github.com/ChrisMunnPS/AZ104Exam/blob/965c57f4f30c78baeaf0efa06e7ea8eaa9bfbd51/questions.js)

El sitio se puede servir como archivos estáticos. La persistencia y buena parte del comportamiento de pantalla se concentran en `app.js`. El README indica que el kit de autoría y su validador se distribuyen por separado. No identificamos un laboratorio de recursos ni terminales simuladas. **Sin licencia explícita localizada**. Diseñaremos un examen original con sesión reanudable y explicación por opción. La nota interna se presentará como resultado de práctica. [Documentación](https://github.com/ChrisMunnPS/AZ104Exam/blob/965c57f4f30c78baeaf0efa06e7ea8eaa9bfbd51/README.md) · [Árbol auditado](https://github.com/ChrisMunnPS/AZ104Exam/tree/965c57f4f30c78baeaf0efa06e7ea8eaa9bfbd51)

### Otros proyectos abiertos que encajan en la academia

| Proyecto | Experiencia y límites | Integración propuesta |
|---|---|---|
| **Azure/Azurite** | Emulador Node de las API de Blob, Queue y Table con pruebas de servicios. Permite practicar operaciones sobre datos locales. Para practicar ARM, Azure Files o permisos de Entra hay que diseñar capacidades específicas. | Probar como contenedor opcional al desarrollar almacenamiento. Fijar versión y verificar las operaciones concretas del laboratorio. MIT y avisos de terceros. [Cobertura](https://github.com/Azure/Azurite/blob/f277e92f12c2ae8c2e8d8a68b71c969cf657e199/README.md) · [Licencia](https://github.com/Azure/Azurite/blob/f277e92f12c2ae8c2e8d8a68b71c969cf657e199/LICENSE) · [Avisos](https://github.com/Azure/Azurite/blob/f277e92f12c2ae8c2e8d8a68b71c969cf657e199/NOTICE.txt) |
| **MicrosoftLearning/AZ-900** | Ejercicios introductorios. En el de bloqueos, el alumno aplica uno y observa la denegación de una eliminación. El ejercicio de origen requiere suscripción. | Adaptar ese par acción–consecuencia para principiantes con recursos simulados. MIT, Microsoft (2024). [Ejercicio](https://github.com/MicrosoftLearning/AZ-900-Microsoft-Azure-Fundamentals/blob/12dfa4ac7f4f7223fe84a1166a81a292910bdc56/Instructions/Labs/08-exercise-configure-resource-lock.md) · [Licencia](https://github.com/MicrosoftLearning/AZ-900-Microsoft-Azure-Fundamentals/blob/12dfa4ac7f4f7223fe84a1166a81a292910bdc56/LICENSE) |
| **microsoft/WhatTheHack** | Retos abiertos con materiales distintos para estudiante y mentor. El taller de gobernanza exige un inquilino, suscripción y preparación del entorno. Incluye temas cuya vigencia debe contrastarse. | Adaptar el formato de incidente y los criterios de éxito. Sustituir la supervisión del mentor por comprobaciones de estado en ejercicios locales seleccionados. MIT. [Taller de gobernanza](https://github.com/microsoft/WhatTheHack/blob/2a29ab427f8c4abe455a1abc2544c0a63f71cea6/022-AzureGovernance/README.md) · [Licencia](https://github.com/microsoft/WhatTheHack/blob/2a29ab427f8c4abe455a1abc2544c0a63f71cea6/LICENSE) |

La decisión de reutilización se toma por archivo. La licencia raíz de un proyecto se contrasta con avisos internos y materiales externos. Un repositorio público sin licencia explícita sirve para estudiar su comportamiento. La distribución de copias o adaptaciones requiere permiso aplicable. [Documentación de GitHub sobre licencias](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/licensing-a-repository)

## Arquitectura propuesta

**Monolito modular en TypeScript.** React y Vite para la interfaz, Fastify para la API y PostgreSQL como base transaccional. En distribución local, el servicio de aplicación sirve también los archivos compilados del frontend. Compose levanta aplicación y base con un volumen persistente. Esto mantiene una sola unidad de instalación y permite probar el motor, los intérpretes y la corrección por separado. Azurite entraría en un perfil posterior de almacenamiento. El MVP se instala desde Windows con Docker compatible o desde Ubuntu en WSL2. La validación de ambos recorridos forma parte de la entrega.

### Estructura prevista después de la aprobación

```text
apps/web/                Interfaz del alumno, lecciones, portal y terminal
apps/api/                Sesiones, intentos, persistencia y API
packages/simulation/     Identidades, recursos, ámbitos y operaciones
packages/commands/       Gramáticas y adaptadores de Azure CLI y PowerShell
packages/assessment/     Rúbricas, exámenes y evidencia por objetivo
packages/content-schema/ Esquemas y validación editorial
content/es/              Fundamentos, rutas, lecciones, escenarios y preguntas
infra/                   Compose, migraciones y configuración local
tests/acceptance/        Recorridos completos y equivalencia entre clientes
```

### Del comando a la evidencia

1. El estudiante elige una acción en el portal o escribe un comando. Cada terminal tiene gramática y formato de salida propios. Por ejemplo, `az group show --name rg-soporte` y `Get-AzResourceGroup -Name rg-soporte` consultan el mismo grupo. El resto de comandos ofrece ayuda sobre el subconjunto disponible.
2. El adaptador traduce la entrada a una operación tipada con actor, objetivo y ámbito. Una sesión identifica al estudiante y otro campo identifica al administrador o usuario representado en el laboratorio. El motor resuelve pertenencias, herencia y permisos efectivos en ese intento.
3. La API registra una mutación válida, su evento y la versión de estado en una transacción. Un identificador de solicitud evita aplicar dos veces un reintento. Una versión esperada permite rechazar escrituras obsoletas entre pestañas y recargar el estado. Una denegación produce evidencia de diagnóstico sin alterar permisos.
4. El corrector lee una instantánea consistente y comprueba los criterios declarados para esa revisión del escenario. La devolución puede indicar «el grupo puede leer Soporte, pero también Finanzas» y llevar al estudiante al ámbito que debe revisar. El evento de evaluación y el avance se guardan juntos.
5. Una interfaz de proveedor separa el motor local de posteriores prácticas reales. Los laboratorios reales tendrán configuración explícita, identidad, límites de coste y limpieza propios. Las entradas de las terminales simuladas se interpretan como datos. Ninguna requiere ejecutar un shell del equipo.

### Contenido y persistencia

La versión 0.2.0 publica el curso AZ-900 en `content/es/az900/`. Cada identificador une una sección, un caso resuelto y dos preguntas diferentes. Los cuadernos de práctica y talleres referencian el módulo por identificador. El servidor conserva las claves de corrección y selecciona el simulacro por dominio. Cada intento guarda los identificadores y el vencimiento. Las preguntas de la primera versión conservan sus identificadores para corregir y revisar intentos antiguos. El perfil registra lectura, configuración del taller, uso de orientación, reto autónomo y resultados de evaluación por separado.

El esquema de un módulo relacionará clases de teoría, figuras, prácticas guiadas, retos y evaluaciones mediante identificadores estables. Cada figura se distribuirá con el contenido local y tendrá rótulos en español, texto alternativo, procedencia y una referencia a la sección donde se interpreta. Cada pregunta apuntará a los objetivos y a las secciones precisas que enseñan su resolución.

La validación editorial distinguirá enlaces válidos de cobertura real. El validador detectará objetivos sin clase, práctica o evaluación, módulos incompletos, referencias rotas y clases teóricas sin figura explicativa. En la revisión técnica se resolverá el ejercicio con lo enseñado, se cotejarán las excepciones con la fuente y se comprobará que la figura permita entender el razonamiento en escritorio y móvil.

Las matrices de objetivos se mantienen en Markdown y alimentan el buscador de teoría del aula. El MVP guarda clases, decisiones, consignas y preguntas en JSON en `content/es`. El motor y las rúbricas de estado están en `packages/simulation.ts`. Cada intento nuevo registra la versión del catálogo. El corrector comprueba, entre otros criterios, que Soporte pueda leer el recurso objetivo, carezca de escritura y siga sin acceso a Finanzas.

PostgreSQL conserva perfil, versión del contenido, inscripción, intento, estado simulado, eventos de actividad, respuestas y evidencias de dominio. Reiniciar un laboratorio crea otro intento. Una revisión editorial conserva los resultados previos con su rúbrica original. El tiempo de examen se calcula con una fecha límite persistida en el servidor. La recomendación de estudio usa evidencia por objetivo, antigüedad y uso de ayudas. Con pocos intentos muestra «evidencia insuficiente» y ofrece un diagnóstico inicial.

### Experiencia y calidad

La identidad visual parte de las láminas de clase. En la [muestra de permisos](docs/imagenes/alcance-rol-lector.png), el azul oscuro enmarca el escenario y el verde menta identifica el ámbito seleccionado. En la aplicación, el mismo estado tendrá rótulo y contorno, incluso en tema claro. Los títulos y el cuerpo usarán una familia sans serif local con acentos legibles, y los comandos una monoespaciada. Los diagramas conservarán el nombre de los recursos al pasar de la teoría al laboratorio para que el alumno pueda reconocerlos.

Cada vista dará prioridad a una tarea. La lección reunirá la pregunta, la figura y su explicación en orden de lectura. El laboratorio mantendrá visible la identidad activa y el ámbito mientras el alumno opera. La devolución mostrará la prueba realizada, el resultado esperado y el observado. En pantallas estrechas las tablas conservarán sus etiquetas y la terminal admitirá desplazamiento horizontal dentro de su panel.

La portada del alumno prioriza la próxima práctica, el motivo de la recomendación y el botón para retomarla. La lección ofrece una explicación breve y un ejemplo editable. El espacio de trabajo muestra el recurso, el encargo y la evidencia obtenida. En móvil, las vistas de encargo, portal y terminal se alternan conservando foco, historial y estado. Los errores llevan código técnico y explicación en español. Tema, contraste, foco visible, navegación por teclado y avisos de estado forman parte de los criterios de aceptación.

La verificación combina pruebas de reglas de dominio y permisos con casos de equivalencia portal/CLI/PowerShell, validación del contenido y pruebas de extremo a extremo. Cada laboratorio tendrá una solución de referencia y contraejemplos. El piloto debe detectar tanto falsas aprobaciones como mensajes que impiden a un principiante descubrir qué investigar.

## Ruta de administración publicada en la versión 0.3.0

Los módulos, diagramas, casos y bancos de autoría propia se cargan desde `content/es/az104/`. La API conserva las claves de corrección. Cada simulacro persiste la muestra por dominio, sus respuestas, la revisión de contenido y el vencimiento en el perfil de PostgreSQL. Las claves anteriores de ambas rutas siguen disponibles.

Los seis diagnósticos de herencia de roles, Blob, App Service, NSG, acceso a pedidos y restauración modelan un conjunto finito de configuraciones y resultados. En herencia y acceso a pedidos, el motor exige reproducir el fallo antes de aplicar cambios. Un cambio efectivo invalida la evidencia anterior. El motor acredita el ensayo cuando todas las sondas observan el resultado previsto, incluidos los accesos que deben seguir denegados. Los tres laboratorios de identidad y acceso, los dos de máquinas virtuales y los tres de almacenamiento utilizan el motor compartido del portal y las terminales. Los catorce escenarios funcionan sin suscripción.

### Azure Storage en la revisión 12

`content/es/almacenamiento.json` define archivos ficticios, ubicaciones, redundancias y calendario. El portal y los adaptadores de `packages/storage-commands.ts` envían operaciones a `apply`. El motor de `packages/storage.ts` separa acceso administrativo, permisos de datos y pruebas con SAS. El corrector distingue el objeto original de una carga posterior y comprueba las lecturas de la identidad solicitada.

El campo opcional `cloud.storage` se crea por intento de almacenamiento. Conserva el inventario, el reloj, la firma simulada y las comprobaciones. La importación valida el escenario, los nombres, los plazos y las referencias. El formato de traslado sigue siendo `academia-azure/1`. Los intentos anteriores conservan su revisión y funcionan sin migración. [Alcance y fuentes de Storage](docs/SIMULADOR-STORAGE.md)

### Máquinas virtuales en la revisión 11

`content/es/maquinas.json` define inventario, tamaños y restricciones. En los dos escenarios de VM, `initialCloud` inicializa un inventario por intento. `apply` delega en `packages/machines.ts` y comprueba los permisos efectivos en el grupo antes de leer o cambiar cada máquina. El corrector exige diagnóstico, configuración válida, comprobación posterior y conservación de los demás recursos y permisos. Un cambio de máquina o de permisos invalida la comprobación afectada.

El campo `fleet` solo se necesita en los escenarios nuevos. Las entradas de historial anteriores siguen siendo válidas sin hora ni identidad. Los perfiles de PostgreSQL no requieren migración. El importador de Pages valida el inventario de la copia contra el escenario. [Operaciones y límites de la simulación](docs/SIMULADOR-VM.md)

## Persistencia de los talleres y evidencia de evaluación

Los talleres de ambas rutas conservan en el perfil un borrador por módulo con el orden visible de las opciones, las selecciones y el uso de orientación. Los valores guardados identifican la opción por su índice en el contenido original. Al reabrir un taller validado antes de incorporar los borradores, se recuperan las selecciones, el orden original y la devolución. Los talleres nuevos sortean su orden al abrirse.

### Compatibilidad de la revisión 9

- Los 69 casos anteriores de AZ-900 se cargan desde `content/es/historico/az900-v8.json`. El motor vuelve a usar los identificadores de un intento abierto hasta su entrega o vencimiento. Los sorteos nuevos toman los identificadores activos, priorizan los menos usados por tipo y dominio y desempatan al azar. El campo opcional `firstSeen` identifica casos nuevos para el perfil. Los intentos antiguos conservan su informe sin ese desglose.
- `content/es/controles.json` separa el diagnóstico de entrada de AZ-104 y los dos cierres de ruta del sorteo de simulacros. El motor admite una entrega por perfil y control. En Pages esto es una ayuda de estudio local. Quien borra el perfil puede empezar de nuevo.
- Alta exige verificar los miembros tras el último cambio a partir de la revisión 9. `verifiedGroups` conserva esa evidencia. Los intentos anteriores siguen su criterio original. La consulta local admite el nombre del grupo en el portal, [Azure CLI](https://learn.microsoft.com/en-us/cli/azure/ad/group/member) o [PowerShell](https://learn.microsoft.com/en-us/powershell/module/az.resources/get-azadgroupmember). Devuelve los miembros directos simulados y omite la autenticación de Microsoft Graph.
- Los campos nuevos son opcionales. El cambio conserva los perfiles existentes y el esquema de PostgreSQL. La [prueba de restauración](CONTRIBUTING.md#restauración-de-postgresql) comprueba una copia aislada.

Mi progreso calcula la evidencia a partir de las selecciones guardadas en cada evaluación entregada o vencida. Las respuestas completas sustentan el diagnóstico por módulo. Las selecciones parciales y las omisiones se cuentan por separado. El puntaje del examen usa todas las preguntas sorteadas.

## Edición pública de GitHub Pages

El aula comparte el contenido, la simulación y la corrección de `packages/learning/` entre los dos despliegues. La compilación `npm run build:pages` selecciona un adaptador que guarda cada cambio de perfil en una transacción IndexedDB. Los plazos de examen se comprueban al volver a abrir el aula. Las respuestas de corrección forman parte del material descargado al navegador para poder realizar las prácticas allí. La compilación Docker usa el adaptador HTTP y PostgreSQL.

El archivo de traslado `academia-azure/1` incluye revisión de contenido y perfil en texto claro. Antes de confirmar, se comprueban el formato, la compatibilidad de la revisión y las referencias al catálogo. La escritura reemplaza el perfil de destino en una sola transacción, conserva la secuencia local de versiones y comprueba los vencimientos. Si otra pestaña cambió el perfil, el alumno debe recargarlo. El archivo es editable y sirve para estudio personal. La instalación Docker queda fuera de este intercambio.
