# Cómputo en el simulacro AZ-104

La revisión 6 incorpora 24 casos de respuesta única y tres de selección múltiple. Cada simulacro sortea ocho simples y dos múltiples de este dominio. Los enunciados y las explicaciones son originales de la academia. Quien retome un intento anterior conserva las preguntas y las claves de su revisión.

## Del caso a la clase

Fuentes de Microsoft Learn consultadas el 12 de diciembre de 2026. Los tres casos de selección múltiple evalúan la previsión de cambios en el ámbito correcto (104.07.04), la ampliación de un disco y su volumen (104.08.05) y las comprobaciones previas a un intercambio de ranuras (104.10.08).

| Objetivo del aula | Fuente técnica |
|---|---|
| 104.07.01 | [Dependencias de recursos en Bicep](https://learn.microsoft.com/es-es/azure/azure-resource-manager/bicep/resource-dependencies) |
| 104.07.02 | [Parámetros de una plantilla ARM](https://learn.microsoft.com/es-es/azure/azure-resource-manager/templates/parameters) |
| 104.07.03 | [Recursos existentes en otro ámbito](https://learn.microsoft.com/es-es/azure/azure-resource-manager/bicep/existing-resource) |
| 104.07.04 | [Previsión de cambios con what-if](https://learn.microsoft.com/es-es/azure/azure-resource-manager/bicep/deploy-what-if) |
| 104.07.05 | [Descompilación de JSON a Bicep](https://learn.microsoft.com/es-es/azure/azure-resource-manager/bicep/decompile) |
| 104.08.01 | [Cuota regional y por familia de vCPU](https://learn.microsoft.com/es-es/azure/virtual-machines/quotas) |
| 104.08.02 | [Cifrado en el host de una VM existente](https://learn.microsoft.com/es-es/azure/virtual-machines/disks-enable-host-based-encryption-portal) |
| 104.08.03 | [Requisitos de traslado entre suscripciones](https://learn.microsoft.com/es-es/azure/azure-resource-manager/management/move-resource-group-and-subscription) |
| 104.08.04 | [Cambio de tamaño y desasignación](https://learn.microsoft.com/es-es/azure/virtual-machines/sizes/resize-vm) |
| 104.08.05 | [Extensión de un disco y su volumen en Windows](https://learn.microsoft.com/es-es/azure/virtual-machines/windows/expand-disks) |
| 104.08.06 | [Distribución de máquinas virtuales para alta disponibilidad](https://learn.microsoft.com/es-es/azure/virtual-machines/availability) |
| 104.08.07 | [Límites del escalado automático en VM Scale Sets](https://learn.microsoft.com/es-es/azure/virtual-machine-scale-sets/virtual-machine-scale-sets-autoscale-overview) |
| 104.09.01 | [Etiquetas y digest de imágenes](https://learn.microsoft.com/es-es/azure/container-registry/container-registry-image-tag-version) |
| 104.09.02 | [Políticas de reinicio en ACI](https://learn.microsoft.com/es-es/azure/container-instances/container-instances-restart-policy) |
| 104.09.03 | [Distribución del tráfico entre revisiones](https://learn.microsoft.com/es-es/azure/container-apps/traffic-splitting) |
| 104.09.04 | [Mínimo y máximo de réplicas](https://learn.microsoft.com/es-es/azure/container-apps/scale-app) |
| 104.10.01 | [Recursos compartidos en un plan de App Service](https://learn.microsoft.com/es-es/azure/app-service/overview-hosting-plans) |
| 104.10.02 | [Escalado vertical y horizontal](https://learn.microsoft.com/es-es/azure/app-service/manage-scale-up) |
| 104.10.03 | [Despliegue y comprobación de la aplicación web](https://learn.microsoft.com/es-es/azure/app-service/quickstart-dotnetcore) |
| 104.10.04 | [Vinculación de un certificado a un host](https://learn.microsoft.com/es-es/azure/app-service/configure-ssl-bindings) |
| 104.10.05 | [Verificación y resolución de un dominio personalizado](https://learn.microsoft.com/es-es/azure/app-service/app-service-web-tutorial-custom-domain) |
| 104.10.06 | [Destino y autorización de copias personalizadas](https://learn.microsoft.com/es-es/azure/app-service/manage-backup) |
| 104.10.07 | [Integración saliente con una red virtual](https://learn.microsoft.com/es-es/azure/app-service/overview-vnet-integration) |
| 104.10.08 | [Intercambio de ranuras y ajustes específicos](https://learn.microsoft.com/es-es/azure/app-service/deploy-staging-slots) |

## Control de pistas de redacción

Aplicamos el [método documentado en el piloto de redes](PILOTO-REDES-AZ-104.md#control-de-pistas-de-redacción). En una pregunta múltiple solo cuenta el conjunto exacto. Se conserva el orden de publicación en los empates de longitud.

| Estrategia | Cómputo antes | Cómputo ahora | Simulacro completo antes | Simulacro completo ahora |
|---|---:|---:|---:|---:|
| Elegir las opciones más largas | 80,0 % | 36,7 % | 58,9 % | 48,0 % |
| Elegir las opciones más cortas | 0,0 % | 30,0 % | 13,3 % | 20,8 % |

En cómputo, la primera estrategia resuelve nueve de las 24 preguntas simples y una de las tres múltiples. La segunda resuelve nueve simples y ninguna múltiple. Elegir siempre las primeras posiciones o siempre las últimas da un 26,7 % esperado en este dominio. Estos cálculos miden pistas de redacción en el banco activo. La calibración de la dificultad requiere observaciones de alumnos.
