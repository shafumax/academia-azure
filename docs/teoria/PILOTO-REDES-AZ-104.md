# Piloto editorial de redes de AZ-104

La revisión 4 del catálogo sustituye las 13 preguntas de respuesta única y las tres de selección múltiple de los módulos 11 a 13 en los simulacros nuevos. Cada caso es de autoría de la academia. Las fuentes de Microsoft Learn se consultaron el 12 de diciembre de 2026.

## Qué se comprueba por objetivo

| Objetivo | Decisión | Fuente técnica |
|---|---|---|
| 104.11.01 | Elegir una subred sin solapamiento que admita 28 NIC. | [Microsoft Learn](https://learn.microsoft.com/es-es/azure/virtual-network/virtual-networks-faq) |
| 104.11.02 | Explicar por qué dos spokes necesitan conectividad adicional. | [Microsoft Learn](https://learn.microsoft.com/es-es/azure/virtual-network/virtual-network-peering-overview) |
| 104.11.03 | Conservar una dirección pública autorizada durante un cambio de NIC. | [Microsoft Learn](https://learn.microsoft.com/es-es/azure/virtual-network/ip-services/public-ip-addresses) |
| 104.11.04 | Seleccionar un prefijo y asociar una tabla de rutas en el origen correcto. | [Microsoft Learn](https://learn.microsoft.com/es-es/azure/virtual-network/virtual-networks-udr-overview) |
| 104.11.05 | Reproducir una conexión con el puerto y el origen afectados. | [Microsoft Learn](https://learn.microsoft.com/es-es/azure/network-watcher/connection-troubleshoot-overview) |
| 104.12.01 | Restringir un flujo por pertenencia a ASG y prioridad. | [Microsoft Learn](https://learn.microsoft.com/es-es/azure/virtual-network/network-security-groups-overview) |
| 104.12.02 | Diagnosticar un bloqueo combinado de subred y NIC. | [Microsoft Learn](https://learn.microsoft.com/es-es/azure/virtual-network/network-security-group-how-it-works) |
| 104.12.03 | Distinguir el puerto del cliente de la conexión de Bastion al huésped. | [Microsoft Learn](https://learn.microsoft.com/es-es/azure/bastion/bastion-nsg) |
| 104.12.04 | Distinguir identidad de subred y autorización en el firewall de Storage. | [Microsoft Learn](https://learn.microsoft.com/es-es/azure/storage/common/storage-network-security) |
| 104.12.05 | Distinguir subrecurso, resolución de nombres y trayecto privado. | [Microsoft Learn](https://learn.microsoft.com/es-es/azure/storage/common/storage-private-endpoints) |
| 104.13.01 | Verificar la delegación desde la zona padre. | [Microsoft Learn](https://learn.microsoft.com/es-es/azure/dns/dns-delegate-domain-azure-dns) |
| 104.13.02 | Diferenciar balanceo de conexiones, comprobación de salud y NAT. | [Microsoft Learn](https://learn.microsoft.com/es-es/azure/load-balancer/components) |
| 104.13.03 | Comprobar por separado el trayecto de la sonda y el del cliente. | [Microsoft Learn](https://learn.microsoft.com/es-es/azure/load-balancer/load-balancer-custom-probe-overview) |

## Control de pistas de redacción

Se ordenan las opciones por cantidad de caracteres, incluidos espacios. Ante empate se conserva el orden publicado. En preguntas de selección múltiple se eligen las dos primeras de ese orden descendente y se acredita únicamente el conjunto correcto. En redes, cada intento sortea seis preguntas simples y dos múltiples.

| Banco de redes | Simples acertadas | Múltiples acertadas | Acierto esperado en los ocho ítems |
|---|---:|---:|---:|
| Anterior | 13/13 | 3/3 | 100 % |
| Revisado | 4/13 | 1/3 | 31,4 % |

Para replicar el cálculo de redes, multiplicá cada proporción por la cantidad de preguntas que se sortean de ese tipo, sumá y dividí por ocho. En el simulacro integral de 40 preguntas la misma estrategia pasa del 84,8 % al 71,0 % esperado. Estos valores miden una pista de redacción. La dificultad y el valor predictivo requieren evidencia con alumnos.

## Prueba con alumnos

Elegir un caso sin mostrar las respuestas correctas. Pedir al alumno que señale el dato decisivo, elija una acción y explique en voz alta por qué descartó su segunda opción. Anotar el identificador del objetivo, la interpretación y qué frase resultó ambigua. Si dos opciones cumplen todas las condiciones del enunciado, devolver el caso a revisión. Volver a probarlo con otro alumno antes de dar por validada la dificultad.
