# Máquinas virtuales en el aula

Revisión 11 · 13 de diciembre de 2026. Las dos prácticas usan recursos ficticios en una suscripción local. Los comandos se interpretan dentro del aula. No requieren credenciales, no abren una consola del sistema ni envían operaciones a Azure.

## Elegí una práctica

- [AZ-900 · Costos de una VM](https://shafumax.github.io/academia-azure/#lab/ahorro) requiere reconocer una VM detenida pero asignada, desasignarla y volver a consultar su estado. Antes de empezar, probá el [cálculo de horas y disco](https://shafumax.github.io/academia-azure/#clase/az900-01/900.01.05).
- [AZ-104 · Capacidad del servicio de pedidos](https://shafumax.github.io/academia-azure/#lab/capacidad) requiere diagnosticar un fallo como Ana, cambiar de tamaño durante la ventana autorizada y repetir la prueba con la misma identidad. Repasá el [cambio de tamaño de VM](https://shafumax.github.io/academia-azure/#clase/az104-08/104.08.04).

En ambos escenarios, el grupo de Soporte puede consultar sus máquinas y el de Finanzas la suya. El administrador puede operar todas. Podés alternar interfaces sin perder cambios. El historial del intento es común y conserva las consultas de las distintas identidades simuladas. Cada intento nuevo empieza con su propio inventario.

## Comandos admitidos en el aula

Usá estos ejemplos en la terminal simulada. Sustituí los nombres por los de tu caso. La CLI también acepta `--name`, `--resource-group` y `--show-details`. Las consultas de detalle registran la comprobación de estado. Listar el inventario permite localizar recursos.

| Tarea | Azure CLI | Azure PowerShell |
|---|---|---|
| Listar VM visibles | `az vm list -d` | `Get-AzVM -Status` |
| Consultar estado | `az vm show -g rg-soporte -n vm-pruebas -d` | `Get-AzVM -ResourceGroupName rg-soporte -Name vm-pruebas -Status` |
| Apagar y conservar asignación | `az vm stop -g rg-soporte -n vm-pruebas` | `Stop-AzVM -ResourceGroupName rg-soporte -Name vm-pruebas -StayProvisioned -Force` |
| Desasignar | `az vm deallocate -g rg-soporte -n vm-pruebas` | `Stop-AzVM -ResourceGroupName rg-soporte -Name vm-pruebas -Force` |
| Iniciar | `az vm start -g rg-soporte -n vm-pruebas` | `Start-AzVM -ResourceGroupName rg-soporte -Name vm-pruebas` |

Para cambiar el tamaño desde Azure CLI, el simulador admite, por ejemplo, `az vm resize -g rg-soporte -n vm-pruebas --size Standard_D4s_v5`. En PowerShell se reconoce este patrón completo en una sola línea, con el mismo grupo en ambas operaciones.

```powershell
$vm = Get-AzVM -ResourceGroupName rg-soporte -Name vm-pruebas; $vm.HardwareProfile.VmSize = "Standard_D4s_v5"; Update-AzVM -ResourceGroupName rg-soporte -VM $vm
```

**Probar servicio** y la instrucción educativa `probar vm-pedidos` simulan una petición a la aplicación. Esta instrucción solo existe en el aula. En el incidente, el motor distingue máquina apagada, servicio con memoria insuficiente y servicio listo. La respuesta HTTP exitosa sigue sujeta a la restricción de vCPU del encargo. Si volvés a cambiar la máquina o sus permisos, repetí la prueba.

## Qué representa la simulación

Las operaciones se completan al instante. Se modelan tres máquinas, cuatro tamaños, discos persistentes y un único escenario de disponibilidad de clúster. Por diseño, los cambios de tamaño del ejercicio requieren desasignar primero. En Azure eso depende del tamaño disponible en el clúster. Se omiten estados transitorios, cuotas regionales, fallos de asignación, precios, reservas, red, tiempos de arranque y contenido de los discos. Las respuestas de las terminales resumen atributos educativos.

El indicador de cómputo distingue una VM detenida con capacidad asignada de otra desasignada. Conservar un disco puede generar costos aun con la VM desasignada. El proceso de pedidos y su límite de memoria son ficticios. Un HTTP 503 real tiene varias causas posibles. La comprobación local exige visibilidad de la VM para practicar con la identidad afectada. El acceso a una aplicación real depende de sus propios controles.

## Referencias de Microsoft Learn

Consultadas el 13 de diciembre de 2026. Para estados, compatibilidad y características se usaron [facturación por estado](https://learn.microsoft.com/es-es/azure/virtual-machines/states-billing), [cambio de tamaño](https://learn.microsoft.com/es-es/azure/virtual-machines/sizes/resize-vm), [serie Dsv5](https://learn.microsoft.com/es-es/azure/virtual-machines/sizes/general-purpose/dsv5-series) y [serie Esv5](https://learn.microsoft.com/es-es/azure/virtual-machines/sizes/memory-optimized/esv5-series).

Las referencias de sintaxis son [az vm](https://learn.microsoft.com/es-es/cli/azure/vm), [Get-AzVM](https://learn.microsoft.com/es-es/powershell/module/az.compute/get-azvm), [Stop-AzVM](https://learn.microsoft.com/es-es/powershell/module/az.compute/stop-azvm), [Start-AzVM](https://learn.microsoft.com/es-es/powershell/module/az.compute/start-azvm) y [Update-AzVM](https://learn.microsoft.com/es-es/powershell/module/az.compute/update-azvm). Para el acceso efectivo se usaron el [ámbito de Azure RBAC](https://learn.microsoft.com/es-es/azure/role-based-access-control/scope-overview) y los [roles generales](https://learn.microsoft.com/es-es/azure/role-based-access-control/built-in-roles/general).
