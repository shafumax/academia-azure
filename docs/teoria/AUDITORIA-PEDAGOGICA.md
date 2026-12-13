# Auditoría pedagógica de AZ-900 y AZ-104

Revisión de contenido 10, 13 de diciembre de 2026. Se partió de la [revisión 9 del repositorio](https://github.com/shafumax/academia-azure/tree/5eeb8488ca5d3813ca69c1652788d2357d6204cb). La pregunta de revisión fue si el estudiante podía justificar su elección y descartar una alternativa razonable a partir de la clase.

| Ruta | Módulos | Objetivos con caso y criterio | Preguntas de lectura y final | Simulacro, simples y múltiples | Distribución por dominio |
|---|---:|---:|---:|---:|---|
| [AZ-900](AZ-900.md) | 11 | 57 | 114 | 57 + 12 | 11, 16, 13 |
| [AZ-104](AZ-104.md) | 15 | 82 | 164 | 82 + 15 | 9, 7, 10, 8, 6 |

Se cotejó la secuencia de objetivos con la [guía de AZ-900 del 20 de julio de 2026](https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/az-900) y la [guía de AZ-104 del 17 de abril de 2026](https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/az-104). Las matrices enlazan cada objetivo al aula y a su lectura oficial. La última columna identifica la decisión practicada y enlaza la referencia complementaria cuando corresponde. Las fuentes se consultaron el 13 de diciembre de 2026.

Para cada objetivo se leyeron la teoría, el caso y la solución, las dos alternativas de práctica y la pregunta de simulacro, incluidas las opciones y las selecciones dobles aplicables. El total de 444 preguntas excluye introducciones, retos, controles de entrada y cierre e históricos. Las dos variantes se reparten entre lectura y final por perfil. Los casos reservados de cierre siguen separados.

## Hallazgos que cambiaron las clases

| Objetivo y caso | Riesgo para el alumno | Qué comprobar ahora |
|---|---|---|
| [104.12.01 · Permitir solo al frontend](https://shafumax.github.io/academia-azure/#clase/az104-12/104.12.01) | Un permiso específico podía dejar pasar otros orígenes por la regla predeterminada de red virtual. | Seguir prioridades 200, 300 y 65000 y probar conexiones nuevas desde dos orígenes. [Reglas de NSG](https://learn.microsoft.com/es-es/azure/virtual-network/network-security-groups-overview) |
| [104.07.04 · Cambio de nombre inesperado](https://shafumax.github.io/academia-azure/#clase/az104-07/104.07.04) | La solución anterior sugería detener la aplicación durante la vista previa. | Mantener el servicio activo y revisar ámbito y parámetros antes de autorizar el despliegue. [Vista previa de Bicep](https://learn.microsoft.com/es-es/azure/azure-resource-manager/bicep/deploy-what-if) |
| [900.07.05 · Lectura de una VM](https://shafumax.github.io/academia-azure/#clase/az900-07/900.07.05) | La solución también aceptaba lectura de todo el grupo sin exigirla. | Identificar el recurso exacto y probar que las máquinas vecinas quedan fuera de la asignación. [Ámbito de Azure RBAC](https://learn.microsoft.com/es-es/azure/role-based-access-control/scope-overview) |
| [104.01.04 · Invitación pendiente con Lector](https://shafumax.github.io/academia-azure/#clase/az104-01/104.01.04) | La teoría daba a entender que solo se asignaban permisos después del canje. | Separar el objeto invitado, la aceptación y la autorización de acceso. [Canje B2B](https://learn.microsoft.com/es-es/entra/external-id/redemption-experience) |
| [900.09.01 · Catálogo y linaje](https://shafumax.github.io/academia-azure/#clase/az900-09/900.09.01) | El objetivo de examen sigue vigente y las condiciones para empezar una implementación cambiaron. | Los casos suponen un catálogo existente. Microsoft concentra la gobernanza en Fabric y mantiene las capacidades existentes de gobierno de Purview hasta el 12 de noviembre de 2027. Seguridad y cumplimiento quedan fuera de ese retiro. [Aviso de Microsoft](https://learn.microsoft.com/es-es/purview/unified-catalog) |
| [900.01.05 · Horas de instancia y disco](https://shafumax.github.io/academia-azure/#clase/az900-01/900.01.05) | El simulacro pedía sumar varios medidores sin desarrollar el cálculo en esa sección. | Dos VM durante cuatro horas a tres unidades por hora más un disco de ocho suman 32. Al llevar las horas a cero quedan ocho. Son importes ficticios. [Estados y cargos de VM](https://learn.microsoft.com/es-es/azure/virtual-machines/states-billing) |
| [104.08.06 · Mantenimiento](https://shafumax.github.io/academia-azure/#clase/az104-08/104.08.06) | La clase nombraba dominios de actualización y de error sin explicar la diferencia que preguntaba la lectura. | Distinguir reinicio planificado, hardware compartido y caída zonal. [Conjuntos de disponibilidad](https://learn.microsoft.com/es-es/azure/virtual-machines/availability-set-overview) |

## Reproducción y límites

Los [criterios de AZ-900](../../content/es/az900/criterios.json) y [AZ-104](../../content/es/az104/criterios.json) se asocian por identificador. La revisión conserva las preguntas publicadas, sus opciones y claves. Los intentos abiertos conservan su selección, versión y vencimiento. No se requiere migración de perfiles.

Las [pruebas de currículo](../../tests/curriculum.test.ts) cotejan cada fila, el enlace de repaso, los criterios y la separación de las preguntas. El [recorrido de navegador](../../scripts/recorrido.mjs) abre los 26 módulos a 360 píxeles y compara los títulos del aula con cada criterio. Además ejercita una selección de actividades en ambos temas. [Cómo reproducirlo](../../CONTRIBUTING.md)

Las pruebas verifican relaciones y corrección contra claves guardadas. La evaluación pedagógica es una revisión editorial interna. Quedan pendientes una segunda lectura docente, medir comprensión con estudiantes nuevos y probar con lector de pantalla y celular físico. Las guías describen habilidades y pueden abarcar temas relacionados. La academia no dispone de las preguntas oficiales ni permite predecir la nota de certificación.
