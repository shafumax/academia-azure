# Identidad y gobernanza en el simulacro AZ-104

La revisión 5 sustituye 15 preguntas de respuesta única y tres de selección múltiple de los módulos 1 a 3. Cada simulacro sortea siete de las primeras y dos de las segundas. Los casos y las explicaciones son originales de la academia.

## Trazabilidad con el aula

Las fuentes técnicas se consultaron el 9 de diciembre de 2026. Cada pregunta enlaza en los resultados con su objetivo del aula. Las tres de selección múltiple requieren combinar decisiones sobre colaboración B2B y ámbito (104.01.04), pertenencia y acceso heredado (104.02.03), o análisis de costos y umbrales (104.03.06).

| Objetivo del aula | Documentación técnica consultada |
|---|---|
| 104.01.01 | [Pertenencia asignada](https://learn.microsoft.com/es-es/entra/fundamentals/concept-learn-about-groups) |
| 104.01.02 | [Reglas dinámicas y atributos](https://learn.microsoft.com/es-es/entra/identity/users/groups-dynamic-membership) |
| 104.01.03 | [Licencias de grupo](https://learn.microsoft.com/es-es/entra/identity/users/licensing-group-advanced) |
| 104.01.04 | [Canje de invitaciones B2B](https://learn.microsoft.com/es-es/entra/external-id/redemption-experience) |
| 104.01.05 | [Métodos de SSPR](https://learn.microsoft.com/es-es/entra/identity/authentication/concept-sspr-howitworks) |
| 104.02.01 | [Roles para datos de blobs](https://learn.microsoft.com/es-es/azure/storage/blobs/assign-azure-role-data-access) |
| 104.02.02 | [Ámbitos de RBAC](https://learn.microsoft.com/es-es/azure/role-based-access-control/scope-overview) |
| 104.02.03 | [Comprobar acceso](https://learn.microsoft.com/es-es/azure/role-based-access-control/check-access) |
| 104.03.01 | [Efecto Deny](https://learn.microsoft.com/es-es/azure/governance/policy/concepts/effect-deny) |
| 104.03.02 | [Bloqueos y planos de acceso](https://learn.microsoft.com/es-es/azure/azure-resource-manager/management/lock-resources) |
| 104.03.03 | [Directivas de etiquetas](https://learn.microsoft.com/es-es/azure/azure-resource-manager/management/tag-policies) |
| 104.03.04 | [Traslado entre grupos](https://learn.microsoft.com/es-es/azure/azure-resource-manager/management/move-resource-group-and-subscription) |
| 104.03.05 | [Suscripción activa en Azure CLI](https://learn.microsoft.com/es-es/cli/azure/manage-azure-subscriptions-azure-cli) |
| 104.03.06 | [Presupuestos y umbrales](https://learn.microsoft.com/es-es/azure/cost-management-billing/costs/tutorial-acm-create-budgets) |
| 104.03.07 | [Jerarquía de administración](https://learn.microsoft.com/es-es/azure/governance/management-groups/overview) |
| 104.03.06 | [Análisis de costos](https://learn.microsoft.com/es-es/azure/cost-management-billing/costs/quick-acm-cost-analysis) |

## Control editorial

Aplicamos el [método de la revisión de redes](PILOTO-REDES-AZ-104.md#control-de-pistas-de-redacción) al banco activo. Elegimos este dominio porque tenía la mayor proporción esperada de aciertos al seleccionar las opciones más largas. El cálculo pondera los dos tipos de pregunta según la cantidad que aparece en cada intento.

| Dominio | Aciertos esperados por longitud en la revisión 4 | En la revisión 5 |
|---|---:|---:|
| Identidad y gobernanza | 87,4 % | 33,3 % |
| Almacenamiento | 76,8 % | 76,8 % |
| Cómputo | 80,0 % | 80,0 % |
| Redes | 31,4 % | 31,4 % |
| Supervisión y mantenimiento | 77,8 % | 77,8 % |
| Simulacro completo (40 preguntas) | 71,0 % | 58,9 % |

En identidad y gobernanza, elegir las más largas resolvía 14 de 15 preguntas simples y dos de tres múltiples. Ahora resuelve cinco simples y una múltiple. Elegir siempre las más cortas da un 15,6 % esperado. La prueba automatizada comprueba ambas estrategias en los dos dominios revisados. La dificultad, la ambigüedad percibida y la capacidad de discriminar entre niveles de preparación requieren una prueba con alumnos.

## Continuidad de los intentos

Los intentos anteriores guardan los identificadores sorteados al comenzar. La revisión conserva en el histórico los enunciados, opciones, claves y explicaciones que corresponden a esos identificadores. Los intentos nuevos eligen las revisiones activas. El cambio no requiere migrar los perfiles en PostgreSQL ni en IndexedDB.
