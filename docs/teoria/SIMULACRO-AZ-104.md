# Revisión completa del simulacro AZ-104

La revisión 7 completa la revisión editorial de los cinco dominios. El banco activo tiene 97 preguntas originales en español para 82 objetivos. Los módulos 04 a 06 incorporan 17 preguntas simples y tres múltiples de almacenamiento. Los módulos 14 y 15 incorporan 13 simples y tres múltiples de supervisión y mantenimiento. Los intentos iniciados conservan la versión sorteada.

## Control del banco completo

Se contrastaron los 15 bloques y las 82 filas de la matriz con la guía en inglés, y se verificaron los enlaces al objetivo del aula y su fuente. Se ejercitó la corrección de las 97 preguntas con 493 combinaciones: omisión y cada opción en las simples, omisión, cada opción aislada y cada pareja en las múltiples. Cada pareja se entregó en orden inverso al de presentación. Se comparó el resultado con la clave y la explicación guardadas. [Guía oficial](https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/az-104) · [Matriz del aula](AZ-104.md)

Cada intento contiene 40 preguntas, dos de selección múltiple por dominio. Para cada estrategia se ordenan las opciones, se toman tantas como indique la pregunta y se acredita solo el conjunto exacto. Los empates por longitud conservan el orden publicado. Las tasas se ponderan por el número de preguntas de cada tipo que realmente se sortean.

| Dominio | Simples + múltiples por intento | Más largas, revisión 6 | Más largas, revisión 7 | Más cortas, revisión 7 | Primeras, revisión 7 | Últimas, revisión 7 |
|---|---:|---:|---:|---:|---:|---:|
| Identidad y gobernanza | 7 + 2 | 33,3 % | 33,3 % | 15,6 % | 25,9 % | 20,7 % |
| Almacenamiento | 5 + 2 | 76,8 % | 30,5 % | 37,8 % | 21,0 % | 34,7 % |
| Cómputo | 8 + 2 | 36,7 % | 36,7 % | 30,0 % | 26,7 % | 26,7 % |
| Redes | 6 + 2 | 31,4 % | 31,4 % | 37,2 % | 23,1 % | 28,8 % |
| Supervisión y mantenimiento | 4 + 2 | 77,8 % | 30,8 % | 10,3 % | 25,6 % | 20,5 % |
| **Simulacro completo** | **30 + 10** | **48,0 %** | **32,9 %** | **26,6 %** | **24,6 %** | **26,3 %** |

Estas cifras cuantifican cuatro pistas de redacción. Sigue pendiente medir con alumnos la dificultad y registrar qué decisiones generan desacuerdo antes de interpretar los resultados como evidencia de preparación para rendir. [Identidad y gobernanza](IDENTIDAD-GOBERNANZA-AZ-104.md) · [Cómputo](COMPUTO-AZ-104.md) · [Redes](PILOTO-REDES-AZ-104.md)

## Fuentes de las preguntas revisadas en esta entrega

Documentación técnica de Microsoft Learn consultada el 12 de diciembre de 2026. Las preguntas múltiples combinan decisiones de los objetivos 104.04.02, 104.05.02, 104.06.06, 104.14.02, 104.14.04 y 104.15.05.

| Objetivo | Decisión y fuente |
|---|---|
| 104.04.01 | [Reglas de red IP y subredes autorizadas](https://learn.microsoft.com/es-es/azure/storage/common/storage-network-security) |
| 104.04.02 | [Ámbito, permisos y vigencia de una SAS](https://learn.microsoft.com/es-es/azure/storage/common/storage-sas-overview) |
| 104.04.03 | [Revocación de una directiva de acceso almacenada](https://learn.microsoft.com/es-es/rest/api/storageservices/define-stored-access-policy) |
| 104.04.04 | [Rotación de las claves de cuenta](https://learn.microsoft.com/es-es/azure/storage/common/storage-account-keys-manage) |
| 104.04.05 | [Permisos de compartición y ACL](https://learn.microsoft.com/es-es/azure/storage/files/storage-files-active-directory-overview) |
| 104.05.01 | [Tipos de cuenta y servicios compatibles](https://learn.microsoft.com/es-es/azure/storage/common/storage-account-overview) |
| 104.05.02 | [Redundancia zonal y lectura geográfica](https://learn.microsoft.com/es-es/azure/storage/common/storage-redundancy) |
| 104.05.03 | [Filtros de replicación de objetos](https://learn.microsoft.com/es-es/azure/storage/blobs/object-replication-overview) |
| 104.05.04 | [Identidad y claves administradas por el cliente](https://learn.microsoft.com/es-es/azure/storage/common/customer-managed-keys-overview) |
| 104.05.05 | [Autorización de copia entre cuentas con AzCopy](https://learn.microsoft.com/es-es/azure/storage/common/storage-use-azcopy-blobs-copy) |
| 104.06.01 | [Conectividad SMB desde Windows](https://learn.microsoft.com/es-es/azure/storage/files/storage-how-to-use-files-windows) |
| 104.06.02 | [Controles de lectura anónima por cuenta y contenedor](https://learn.microsoft.com/es-es/azure/storage/blobs/anonymous-read-access-configure) |
| 104.06.03 | [Niveles en línea y rehidratación](https://learn.microsoft.com/es-es/azure/storage/blobs/access-tiers-overview) |
| 104.06.04 | [Restauración de contenedores](https://learn.microsoft.com/es-es/azure/storage/blobs/soft-delete-container-overview) |
| 104.06.05 | [Recuperación de archivos desde instantáneas](https://learn.microsoft.com/es-es/azure/storage/files/storage-snapshots-files) |
| 104.06.06 | [Filtros y acciones de ciclo de vida](https://learn.microsoft.com/es-es/azure/storage/blobs/lifecycle-management-policy-structure) |
| 104.06.07 | [Recuperación de una versión de blob](https://learn.microsoft.com/es-es/azure/storage/blobs/versioning-overview) |
| 104.14.01 | [Granularidad y agregación de métricas](https://learn.microsoft.com/es-es/azure/azure-monitor/metrics/analyze-metrics) |
| 104.14.02 | [Categorías y destinos de diagnóstico](https://learn.microsoft.com/es-es/azure/azure-monitor/essentials/diagnostic-settings) |
| 104.14.03 | [Columnas de la tabla Heartbeat](https://learn.microsoft.com/es-es/azure/azure-monitor/reference/tables/heartbeat) |
| 104.14.04 | [Reglas de procesamiento de alertas](https://learn.microsoft.com/es-es/azure/azure-monitor/alerts/alerts-processing-rules) |
| 104.14.05 | [Azure Monitor para Storage](https://learn.microsoft.com/es-es/azure/storage/common/storage-insights-overview) |
| 104.14.06 | [Pruebas periódicas con Connection Monitor](https://learn.microsoft.com/es-es/azure/network-watcher/connection-monitor-overview) |
| 104.15.01 | [Región del almacén de Recovery Services](https://learn.microsoft.com/es-es/azure/backup/backup-create-recovery-services-vault) |
| 104.15.02 | [Instancia de Azure Disk Backup](https://learn.microsoft.com/es-es/azure/backup/disk-backup-overview) |
| 104.15.03 | [Programación, puntos y retención](https://learn.microsoft.com/es-es/azure/backup/backup-azure-vms-introduction) |
| 104.15.04 | [Restauración de una VM en un destino alternativo](https://learn.microsoft.com/es-es/azure/backup/backup-azure-arm-restore-vms) |
| 104.15.05 | [Punto de recuperación y red del test failover](https://learn.microsoft.com/es-es/azure/site-recovery/site-recovery-test-failover-to-azure) |
| 104.15.06 | [Reprotección después de una conmutación](https://learn.microsoft.com/es-es/azure/site-recovery/azure-to-azure-how-to-reprotect) |
| 104.15.07 | [Seguimiento e informes de Azure Backup](https://learn.microsoft.com/es-es/azure/backup/configure-reports) |
