# Azure Storage en el aula · revisión 12

Tres prácticas originales en español. Consulta de Microsoft Learn del 13 de diciembre de 2026. La comprobación en ejecución se limita al simulador local. Podés alternar portal, Azure CLI y PowerShell dentro del mismo intento.

| Práctica y clase | Antes de empezar | Evidencia para aprobar |
| --- | --- | --- |
| [Documentos](https://shafumax.github.io/academia-azure/#lab/almacenamiento) · [900.06.01](https://shafumax.github.io/academia-azure/#clase/az900-06/900.06.01) | Diferenciar objeto y archivo compartido. Repasar [redundancia](https://shafumax.github.io/academia-azure/#clase/az900-06/900.06.03). | Elegir protección ante la pérdida de una zona en la misma región. Crear la cuenta, el contenedor privado y el recurso compartido. Cargar y leer los dos documentos. |
| [Entrega](https://shafumax.github.io/academia-azure/#lab/entrega) · [104.04.02](https://shafumax.github.io/academia-azure/#clase/az104-04/104.04.02) | Diferenciar el rol de administración Reader de un rol de datos y reconocer el ámbito de un contenedor. | Ana lee con el mínimo permiso. El proveedor solo lee el informe autorizado mediante HTTPS antes de las 11:00 UTC. Se comprueban la denegación de escritura y la caducidad. |
| [Recuperación](https://shafumax.github.io/academia-azure/#lab/restauracion) · [104.06.04](https://shafumax.github.io/academia-azure/#clase/az104-06/104.06.04) | Entender eliminación temporal y retención. El versionado está desactivado. | Investigar los eliminados, recuperar el original y leer el pedido P-204 como Ana sin perder el segundo informe ni ampliar permisos. |

![El informe eliminado tiene cinco días de retención restantes. El archivo de reserva sigue activo.](imagenes/simulador-storage-r12.png)

## Cómo investigar el incidente

1. Como Administrador, consultá los blobs activos. Incluí después los eliminados. El período era de siete días y ya transcurrieron dos.
2. Restaurá el original dentro del plazo. Volvé a listar los objetos activos.
3. Cambiá a Ana y descargá el informe. Leé el identificador del pedido. Si falta el acceso de datos, revisá el rol y su ámbito.

En la CLI simulada podés ejecutar las primeras dos acciones, una línea por vez.

```sh
az storage blob list --account-name stacademia01 --container-name informes --auth-mode login
az storage blob list --account-name stacademia01 --container-name informes --auth-mode login --include d
az storage blob undelete --account-name stacademia01 --container-name informes --name informe.csv --auth-mode login
```

En PowerShell, comprobá con Ana que el archivo volvió a estar disponible.

```powershell
Get-AzStorageBlob -Container informes -Context $ctx
Get-AzStorageBlobContent -Context $ctx -Container informes -Blob informe.csv -Destination informe.csv
```

## Límites del modelo y errores frecuentes

- **Cuenta**. Una cuenta StorageV2 por intento en `rg-soporte` y `eastus`. La creación acepta LRS, ZRS o GRS estándar. El aula comprueba el formato del nombre y la redundancia elegida. La disponibilidad global, la replicación física, las migraciones entre SKU y las tarifas quedan fuera del modelo. [Creación de cuentas](https://learn.microsoft.com/es-es/azure/storage/common/storage-account-create) · [Nombres](https://learn.microsoft.com/es-es/azure/azure-resource-manager/management/resource-name-rules#microsoftstorage) · [Redundancia](https://learn.microsoft.com/es-es/azure/storage/common/storage-redundancy)
- **Datos**. Los contenedores son privados. Los archivos ficticios son `informe.csv`, `reserva.csv` y `guia.txt`. La descarga muestra su contenido. Las cargas conservan el nombre y rechazan sobrescrituras. Azure Files simula la raíz de un recurso compartido y la ruta de red, sin montar SMB ni tocar el equipo. [Azure Files](https://learn.microsoft.com/es-es/azure/storage/files/storage-how-to-create-file-share)
- **Identidad**. Administrador tiene los permisos de administración y datos necesarios, incluido solicitar la clave de delegación. Ana comienza con Reader en el grupo y puede recibir una asignación directa de Storage Blob Data Reader o Storage Blob Data Contributor sobre una cuenta o contenedor. En recuperación ya tiene lectura del contenedor. Solo se simulan lectura, carga, eliminación y restauración de objetos para el rol de colaborador. Cambiar el rol exige repetir la lectura. La propagación se considera inmediata. Files usa un contexto separado reservado al administrador. [Permisos para blobs](https://learn.microsoft.com/es-es/azure/storage/blobs/assign-azure-role-data-access)
- **SAS de delegación de usuario**. Se conserva una firma ficticia por intento, sin emitir credenciales. Reemplazarla reinicia las pruebas locales. En Azure, generar otra SAS no invalida automáticamente la anterior. Las sondas usan la firma del proveedor por HTTPS. La de escritura comprueba autorización sin cambiar bytes. El corrector también revisa protocolo, recurso, permiso y plazo. [Delegación mediante CLI](https://learn.microsoft.com/es-es/azure/storage/blobs/storage-blob-user-delegation-sas-create-cli) · [Delegación mediante PowerShell](https://learn.microsoft.com/es-es/azure/storage/blobs/storage-blob-user-delegation-sas-create-powershell)
- **Reloj y retención**. Cada intento empieza el 10 de abril de 2030 a las 10:00 UTC y solo avanza de forma manual hasta 30 días. El aula retira el objeto al cumplirse la retención y rechaza como solución una carga posterior del mismo nombre. Si se perdió el original o faltan pruebas anteriores al vencimiento, elegí **Nuevo intento**. [Eliminación temporal](https://learn.microsoft.com/es-es/azure/storage/blobs/soft-delete-blob-overview) · [Recuperación](https://learn.microsoft.com/es-es/azure/storage/blobs/soft-delete-blob-manage)
- **Terminal**. Escribí `ayuda` para consultar los parámetros admitidos. Se interpretan datos sin ejecutar comandos del sistema. Los identificadores de Ana y la suscripción son locales. En PowerShell el aula prepara `$ctx` para blobs y `$ctxFiles` para archivos. El historial del alumno incluye las acciones de todas las identidades. Evitá ingresar secretos reales.

Las instrucciones `restaurar informes informe.csv`, `probar-sas leer`, `probar-sas escribir` y `avanzar 60`, `avanzar 1440` o `avanzar 10080` son exclusivas del aula. El intervalo se expresa en minutos.

## Referencias de comandos

| Operación | Azure CLI | Azure PowerShell |
| --- | --- | --- |
| Cuenta | [account](https://learn.microsoft.com/es-es/cli/azure/storage/account) | [Crear](https://learn.microsoft.com/es-es/powershell/module/az.storage/new-azstorageaccount) · [Consultar](https://learn.microsoft.com/es-es/powershell/module/az.storage/get-azstorageaccount) |
| Contenedor | [container](https://learn.microsoft.com/es-es/cli/azure/storage/container) | [Crear](https://learn.microsoft.com/es-es/powershell/module/az.storage/new-azstoragecontainer) |
| Blob | [blob](https://learn.microsoft.com/es-es/cli/azure/storage/blob) | [Listar](https://learn.microsoft.com/es-es/powershell/module/az.storage/get-azstorageblob) · [Cargar](https://learn.microsoft.com/es-es/powershell/module/az.storage/set-azstorageblobcontent) · [Descargar](https://learn.microsoft.com/es-es/powershell/module/az.storage/get-azstorageblobcontent) · [Eliminar](https://learn.microsoft.com/es-es/powershell/module/az.storage/remove-azstorageblob) · [Emitir SAS](https://learn.microsoft.com/es-es/powershell/module/az.storage/new-azstorageblobsastoken) |
| Azure Files | [share-rm](https://learn.microsoft.com/es-es/cli/azure/storage/share-rm) · [file](https://learn.microsoft.com/es-es/cli/azure/storage/file) | [Crear recurso](https://learn.microsoft.com/es-es/powershell/module/az.storage/new-azrmstorageshare) · [Cargar](https://learn.microsoft.com/es-es/powershell/module/az.storage/set-azstoragefilecontent) · [Descargar](https://learn.microsoft.com/es-es/powershell/module/az.storage/get-azstoragefilecontent) |
