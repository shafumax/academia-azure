# Plan teórico-práctico de AZ-900 y AZ-104

Alcance activo del 7 de diciembre de 2026. AZ-900 introduce los fundamentos y AZ-104 profundiza en administración. Entre ambas rutas hay ocho dominios, 26 grupos de habilidades y 139 viñetas en las guías examinadas. Cada ruta tendrá su propio seguimiento y evaluación.

## Alcance que habrá que verificar antes de publicar

| Examen | Versión de objetivos de Microsoft | Dominios | Grupos de habilidades | Viñetas de objetivos |
|---|---|---:|---:|---:|
| [AZ-900](https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/az-900) | 20/07/2026 | 3 | 11 | 57 |
| [AZ-104](https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/az-104) | 17/04/2026 | 5 | 15 | 82 |

Los recuentos proceden de la sección de habilidades medidas de las guías en inglés. Se contaron los encabezados de dominio con porcentaje, sus subencabezados de habilidades y las viñetas que dependen de ellos. Una viñeta puede contener varias operaciones. En la producción editorial habrá que desglosar esas operaciones y revisar los temas relacionados. El material de la academia se redactará en español.

## Cómo usar la matriz

El inventario detallado conserva el orden de cada guía para contrastar su alcance. Cada identificador tiene un tema, un resultado de aprendizaje y una lectura oficial. Los once módulos publicados de AZ-900 siguen este inventario. Cada fila de su matriz abre la sección del aula con teoría y práctica. AZ-104 continúa en desarrollo. [57 objetivos de AZ-900](teoria/AZ-900.md) · [82 objetivos de AZ-104](teoria/AZ-104.md)

En cada fila, la clase ilustrada enseñará a tomar una decisión y la práctica permitirá observar sus consecuencias. El módulo incorporará una variante guiada, un reto sin asistencia y preguntas originales con explicaciones para todas las opciones. En diseño de arquitectura, la evidencia será el cumplimiento de restricciones y la explicación del alumno. En administración, el corrector observará estado, permisos o señales.

### AZ-900

[Temario oficial de AZ-900](https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/az-900)

| Dominio y peso | Clase teórica ilustrada | Práctica y evidencia de aprendizaje |
|---|---|---|
| Conceptos de nube · 25–30 % | Responsabilidad compartida, consumo, elasticidad y modelos IaaS, PaaS y SaaS. | Repartir tareas de actualización y recuperación entre cliente y proveedor en tres servicios. Justificar cada cambio de responsable. |
| Arquitectura y servicios · 35–40 % | Relación entre región, zona, suscripción y grupo de recursos. Comparación visual de cómputo, redes, almacenamiento e identidad. | Ubicar una aplicación y sus datos en un diagrama y predecir qué seguiría disponible al perder una zona. |
| Administración y gobernanza · 30–35 % | Costes, directivas, bloqueos, despliegue y monitorización. | Interpretar una estimación, elegir un control para evitar eliminaciones y seleccionar la señal que confirmaría una incidencia. |

### AZ-104

[Temario oficial de AZ-104](https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/az-104)

| Dominio y peso | Clase teórica ilustrada | Práctica y evidencia de aprendizaje |
|---|---|---|
| Identidad y gobernanza · 20–25 % | Usuarios, grupos, herencia de permisos, suscripciones y directivas. | Corregir una asignación de lectura y probar acceso con dos identidades y dos ámbitos. |
| Almacenamiento · 15–20 % | Cuentas y redundancia, acceso a datos, Blob y Files. | Restaurar un blob y comprobar por separado permiso, acceso por red y recuperación del contenido. |
| Cómputo · 20–25 % | Despliegues ARM/Bicep, VM, contenedores y App Service. | Interpretar un cambio de plantilla y comprobar el recurso creado. Comparar en qué servicio desplegar una segunda carga. |
| Redes · 15–20 % | Subredes, seguridad, DNS, balanceo e interconexión. | Corregir una regla con el ASG como destino y verificar qué interfaces reciben tráfico web. |
| Supervisión y mantenimiento · 10–15 % | Métricas, registros, alertas, copias y recuperación. | Interpretar una alerta, elegir un punto de recuperación y verificar el dato restaurado. |

## Prácticas de las once familias de AZ-900

| Familia de fundamentos | Evidencia que producirá el estudiante |
|---|---|
| Computación en la nube | Repartir responsabilidades entre cliente y proveedor para una aplicación. |
| Beneficios de la nube | Explicar qué decisión mejora disponibilidad, elasticidad o capacidad de gestión en un escenario dado. |
| Tipos de servicio | Elegir entre IaaS, PaaS y SaaS para tres cargas y justificar quién mantiene cada capa. |
| Arquitectura de Azure | Situar recursos, regiones, zonas y ámbitos de administración en un esquema. |
| Cómputo y redes | Elegir un servicio de ejecución y una conexión para una aplicación con requisitos concretos. |
| Almacenamiento | Seleccionar un servicio y una opción de redundancia para datos con un patrón de uso conocido. |
| Identidad, acceso y seguridad | Explicar quién es el usuario y predecir su acceso al interpretar una asignación de rol. |
| Gestión de costes | Comparar dos estimaciones y detectar qué variable explica la diferencia. |
| Gobernanza y cumplimiento | Distinguir cuándo aplicar una directiva, una etiqueta o un bloqueo. |
| Administración y despliegue | Elegir portal, terminal o plantilla para una tarea puntual y otra repetible. |
| Monitorización | Elegir entre métricas de la aplicación, estado del servicio y recomendaciones ante tres avisos distintos. |

## Qué material falta en AZ-104

El primer caso del MVP cubre solo parte de identidad y gobernanza. La ruta completa deberá desarrollar las siguientes quince familias. La numeración es editorial y permitirá asociar cada viñeta de Microsoft con una clase, un laboratorio o una decisión observable y una pregunta. [Guía completa de AZ-104](https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/az-104)

| Familia | Actividad adicional para cerrar cobertura |
|---|---|
| ID-1 · Usuarios y grupos | Crear identidades internas y externas, actualizar propiedades y revisar un caso de licencias y otro de recuperación de acceso mediante SSPR. |
| ID-2 · Acceso a recursos | Comparar roles incorporados, asignaciones en varios niveles y permisos efectivos. |
| ID-3 · Suscripciones y gobernanza | Aplicar políticas, bloqueos y etiquetas. Interpretar jerarquías, presupuestos y alertas de coste. |
| AL-1 · Acceso a almacenamiento | Comparar los efectos de identidad, credenciales de acceso, firmas SAS y reglas de red. |
| AL-2 · Cuentas | Elegir propiedades de cuenta y redundancia para un requisito de disponibilidad y movimiento de datos. |
| AL-3 · Azure Files y Blob | Configurar recursos compartidos y contenedores, aplicar protección y comprobar una recuperación. |
| CO-1 · ARM y Bicep | Interpretar una plantilla con parámetros, modificarla y verificar el despliegue. |
| CO-2 · Máquinas virtuales | Comparar configuración, discos, disponibilidad y escalado ante un cambio de carga. |
| CO-3 · Contenedores | Diferenciar registro de imágenes, instancias y aplicaciones de contenedor. Observar revisión y escalado donde corresponda. |
| CO-4 · App Service | Elegir el plan y trabajar con configuración, escalado y ranuras de despliegue. |
| RE-1 · Redes virtuales | Resolver direccionamiento, emparejamiento y rutas mediante una topología anotada. |
| RE-2 · Acceso seguro | Interpretar reglas efectivas y elegir acceso administrativo o privado apropiado. |
| RE-3 · Nombres y balanceo | Reparar una resolución DNS y verificar el estado de la sonda de un balanceador. |
| MO-1 · Monitorización | Elegir una métrica o registro, consultar señales, configurar una alerta y comprobar su acción. |
| MO-2 · Copia y recuperación | Relacionar almacén, política y punto de recuperación. Comprobar restauración y recuperación ante desastres en casos distintos. |
