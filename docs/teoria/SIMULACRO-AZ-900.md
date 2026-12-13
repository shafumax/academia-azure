# Revisión 9 del simulacro AZ-900

El banco contiene 57 preguntas de respuesta única y 12 de selección doble. Cada pregunta tiene un objetivo, una sección de clase y una explicación por opción. Son casos originales de práctica. La [matriz de objetivos](AZ-900.md) enlaza las lecturas y la [guía de Microsoft](https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/az-900) define la cobertura de referencia. Consulta del 13 de diciembre de 2026.

## ¿Cuánto se puede acertar sin leer el caso?

En el banco anterior, una persona que siempre elegía las opciones más cortas podía esperar un 53,9 % de aciertos. Se reescribieron los 69 casos con identificadores nuevos y se conservó el [banco anterior](../../content/es/historico/az900-v8.json) para corregir los intentos iniciados.

| Dominio | Simples + dobles | Más cortas v8 | Más cortas v9 | Más largas v9 | Primeras v9 | Últimas v9 |
|---|---:|---:|---:|---:|---:|---:|
| Conceptos de nube | 9 + 2 | 53,6 % | 30,9 % | 27,3 % | 31,8 % | 31,8 % |
| Arquitectura y servicios | 14 + 2 | 58,1 % | 32,3 % | 19,4 % | 32,3 % | 29,2 % |
| Administración y gobernanza | 11 + 2 | 49,0 % | 33,8 % | 11,3 % | 28,2 % | 32,1 % |
| **Intento de 40 preguntas** | **34 + 6** | **53,9 %** | **32,4 %** | **18,9 %** | **30,8 %** | **30,8 %** |

Las tasas corresponden al primer sorteo de un perfil. Para reproducirlas, ordená las opciones según cada regla y conservá el orden publicado en los empates por longitud. Tomá una o dos opciones según el caso. Solo cuenta el conjunto correcto completo. Calculá la fracción de aciertos por tipo y dominio, multiplicala por su cupo en el intento y dividí la suma por el total de preguntas del dominio o del intento.

Las [pruebas de revisión](../../tests/revisiones.test.ts) detectan si alguna regla resuelve al menos la mitad de un dominio en cualquiera de las rutas. También prueban el motor con 360 combinaciones en AZ-900 y 493 en AZ-104, incluidas las omisiones, cada selección individual y las parejas en orden inverso. Comparan la corrección con las claves y explicaciones guardadas.

La longitud todavía da pistas en algunos casos. Estas cifras miden patrones del banco. Para estimar dificultad y detectar opciones ambiguas hacen falta respuestas de estudiantes y revisión docente. El porcentaje del aula no predice la puntuación de Microsoft.

## Fuentes complementarias de la revisión

Además de las matrices de [AZ-900](AZ-900.md) y [AZ-104](AZ-104.md), se usaron las siguientes referencias de Microsoft Learn para los casos y las prácticas de esta entrega. Consulta del 13 de diciembre de 2026.

- Para interpretar una acción administrativa, consultá el [registro de actividad](https://learn.microsoft.com/en-us/azure/azure-monitor/fundamentals/activity-log), los [bloqueos de recursos](https://learn.microsoft.com/en-us/azure/azure-resource-manager/management/lock-resources) y las [salidas de las plantillas ARM](https://learn.microsoft.com/en-us/azure/azure-resource-manager/templates/outputs).
- Para comparar las copias por zona o región y calcular direcciones utilizables, revisá [redundancia de Storage](https://learn.microsoft.com/en-us/azure/storage/common/storage-redundancy) y [preguntas sobre redes virtuales](https://learn.microsoft.com/en-us/azure/virtual-network/virtual-networks-faq).
- Para investigar el error 403, contrastá el [ámbito de Azure RBAC](https://learn.microsoft.com/en-us/azure/role-based-access-control/scope-overview), la [autorización de blobs](https://learn.microsoft.com/en-us/azure/storage/blobs/authorize-access-azure-active-directory) y las [reglas de red de Storage](https://learn.microsoft.com/en-us/azure/storage/common/storage-network-security).
