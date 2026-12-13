# Revisión previa al lanzamiento · 1.0.0-rc.1

13 de diciembre de 2026. Base auditada [7b2240a](https://github.com/shafumax/academia-azure/tree/7b2240a887aed2bcd66524b5a53a9a425fd13a01). El catálogo sigue en la revisión 12. La candidata está lista para un [piloto de cinco personas](PILOTO.md). Falta observar uso real antes de presentar la versión como estable.

## Hallazgos por impacto

| Impacto | Cómo reproducirlo en la base | Resultado de la revisión |
| --- | --- | --- |
| Alto · navegación sin ratón | En Chrome a 360 px, desde «Saltar al contenido», presionar Tab. En [el menú](https://github.com/shafumax/academia-azure/blob/7b2240a887aed2bcd66524b5a53a9a425fd13a01/apps/web/style.css) cerrado el foco llegaba a un botón con coordenada horizontal −220 px. | Corregido. El menú cerrado queda oculto para el teclado. Al abrirlo se desactiva el contenido de fondo. Escape devuelve el foco al botón. |
| Alto · variedad entre intentos | En [el motor](https://github.com/shafumax/academia-azure/blob/7b2240a887aed2bcd66524b5a53a9a425fd13a01/packages/learning/learning.ts) comparar dos simulacros de 40 preguntas. AZ-900 tiene 69 preguntas y cada dominio de AZ-104 aporta dos múltiples entre tres. | Hay repeticiones inevitables incluso con rotación. AZ-900 repite al menos 11 preguntas entre dos sorteos de 40 y AZ-104 al menos una múltiple por dominio. El aula distingue casos repetidos. No usar una segunda nota como evidencia independiente. Ampliar el banco tras observar distractores con estudiantes. |
| Medio · acceso directo a la teoría | Abrir la devolución de una pregunta y seguir el enlace de repaso. [La vista original](https://github.com/shafumax/academia-azure/blob/7b2240a887aed2bcd66524b5a53a9a425fd13a01/apps/web/Course.tsx) desplazaba la pantalla sin cambiar el foco al objetivo. | Corregido y probado en los 139 destinos. Pendiente validar el anuncio con lector de pantalla real. |
| Medio · transparencia y contacto | Abrir una clase desde un enlace externo y buscar el alcance, dónde se guarda el avance y cómo informar un error. | Se explican el carácter independiente, las preguntas propias y el entorno de guardado. Un enlace abre un formulario en GitHub con el módulo y, cuando corresponde, el objetivo. El alumno decide si lo envía. |
| Medio · distribución | Revisar los archivos de las dos compilaciones. Faltaba un inventario consolidado de atribuciones. | Vite genera `avisos.txt` desde las dependencias distribuidas. El repositorio carece de una licencia general propia. La elección corresponde al responsable. Ver [procedencia](REUTILIZACION.md). |
| Bajo · presentación y descarga | En [el HTML original](https://github.com/shafumax/academia-azure/blob/7b2240a887aed2bcd66524b5a53a9a425fd13a01/index.html) faltaban icono y portada social. El archivo principal de Pages medía 503.970 bytes. | Se incorporaron portada de 1200 × 630 e icono. La compilación separa React, lo que permite cachearlo por separado. El mayor archivo JS quedó en 304.602 bytes. Esta medición no prueba una mejora de tiempo de carga. |

## Cobertura y calidad de las evaluaciones

Se compararon la fecha, cantidad de viñetas y pesos por dominio de las guías de Microsoft Learn con las matrices y con el sorteo real. La verificación estructural abarca los 26 módulos. Comprueba identificador, fuente, caso, criterio, pregunta de lectura, final de módulo y banco de simulacro. Hay además cuatro clases introductorias. El diagrama general de cada módulo se complementa con figuras específicas en algunas secciones. La comprobación de enlaces no equivale a una revisión editorial de cada afirmación.

| Guía oficial y matriz | Objetivos por dominio | Banco simple + múltiple por dominio | Preguntas por intento |
| --- | --- | --- | --- |
| [AZ-900, 20 de julio de 2026](https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/az-900) · [matriz](teoria/AZ-900.md) | 15, 27, 15 | 15+4, 27+4, 15+4 | 11, 16, 13 |
| [AZ-104, 17 de abril de 2026](https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/az-104) · [matriz](teoria/AZ-104.md) | 15, 17, 24, 13, 13 | 15+3, 17+3, 24+3, 13+3, 13+3 | 9, 7, 10, 8, 6 |

Cada dominio incluye dos preguntas múltiples por intento. En 100 perfiles simulados por ruta se respetaron los cupos y se observaron 69/69 y 97/97 preguntas. Sin repetición dentro de un intento. Se calcularon también los aciertos esperados por estrategias mecánicas, ponderando la cuota de cada banco simple y múltiple. En empates de longitud se conserva el orden original.

| Estrategia sobre 40 | Primera posición | Última posición | Mayor longitud | Menor longitud |
| --- | ---: | ---: | ---: | ---: |
| AZ-900 | 12,33 | 12,33 | 7,58 | 12,97 |
| AZ-104 | 9,86 | 10,50 | 13,16 | 10,64 |

La posición o la longitud por sí solas no alcanzan la mitad del examen. La dificultad y la calidad de los distractores necesitan evidencia de respuestas humanas. El simulacro es una práctica propia sin equivalencia establecida con la puntuación oficial.

### Muestra de preguntas revisadas en detalle

| Identificador | Dato decisivo que enseña la clase | Contraste técnico |
| --- | --- | --- |
| exam-900.06.03-v2 | GRS puede perder el último cambio confirmado ante una pérdida regional. La réplica secundaria se actualiza de forma asíncrona antes de la conmutación. | [Redundancia](https://learn.microsoft.com/es-es/azure/storage/common/storage-redundancy) |
| exam-104.04.02-v2 | Quitar listado a una SAS de contenedor deja la posibilidad de leer otros blobs por URL. El proveedor debe recibir permiso sobre un único blob. | [Recursos y permisos de una SAS](https://learn.microsoft.com/es-es/azure/storage/common/storage-sas-overview) |
| exam-104.06.04-v2 | Si se borró el contenedor, se restaura el contenedor durante la retención. Reutilizar el nombre puede impedirlo. | [Retención de contenedores](https://learn.microsoft.com/es-es/azure/storage/blobs/soft-delete-container-overview) |
| exam-104.11.01-v2 | Con cinco IP reservadas, una /27 aporta 27 utilizables y una /26 aporta 59. La alternativa /25 ofrecida se solapa con la subred ocupada. | [Direcciones reservadas en una red virtual](https://learn.microsoft.com/es-es/azure/virtual-network/virtual-networks-faq) |

## Comprobaciones reproducibles

1. Con Node 24, ejecutar `npm ci`, `npm test` y `npm run audit:aula -- --fuentes`. Pasaron 58 pruebas. Se recibieron respuestas HTTP 200 para 200 URL de Microsoft Learn del catálogo y las matrices, siete tras redirección. La consulta requiere red y no forma parte de la compilación. No se comprobó el destino de cada fragmento externo ni todo el archivo de investigación.
2. Ejecutar `npm run build`, `npm run build:pages` y `npm run test:aula` con Chrome. Para Docker, iniciar `docker compose up -d --build` y repetir el último comando con `AULA_TEST_URL=http://localhost:8094/`. Se completaron ocho laboratorios de portal y seis diagnósticos. Se verificaron teclado, temas claro y oscuro, ejemplos de escritura en ambas terminales y análisis automático de accesibilidad en pantallas seleccionadas. Se probaron anchos de 360 y 1280 px en Chrome de escritorio.
3. Revisar [pruebas históricas](../tests/revisiones.test.ts) y [traslado](../tests/controles.test.ts). Cubren enunciados, opciones, claves, plazo y corrección de intentos históricos. El recorrido de Pages exporta e importa progreso entre dos contextos de navegador aislados. Docker conserva el perfil por cookie y PostgreSQL.
4. Revisar [los escenarios de acceso](../tests/simulation.test.ts), [los diagnósticos](../tests/operations.test.ts) y [Storage](../tests/almacenamiento.test.ts). Se ejercitan configuraciones insuficientes, permisos excesivos y soluciones válidas. El portal y los intérpretes convergen en el motor. El caso de restauración exige recuperar el archivo original y leerlo como Ana.

## Privacidad y límites técnicos

En [Docker](../apps/api/server.ts) la cookie de perfil es HttpOnly y SameSite Strict. Se comprueba la versión antes de guardar y se registran identificadores de petición para evitar repeticiones. La API entrega el catálogo de preguntas sin sus claves y devuelve resultados corregidos al finalizar. El servidor es para práctica local. El archivo Compose publica el puerto en la interfaz local.

En [Pages](../apps/web/browser-profile.ts) cada perfil pertenece al navegador. Al compartir un perfil de navegador se comparte el historial. La aplicación descarga las claves para corregir en el dispositivo. Las copias en texto claro contienen respuestas y comandos. Evitá escribir credenciales o adjuntar copias a los informes públicos. El análisis de dependencias de producción con `npm audit --omit=dev` informó cero vulnerabilidades conocidas en esta consulta. Esta revisión no certifica la seguridad de un despliegue público de la API.
