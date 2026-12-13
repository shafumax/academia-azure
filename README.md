![Academia Azure · Aprendé Azure practicando. 14 escenarios simulados en español.](public/portada.png)

# Academia Azure

[![Pruebas y publicación](https://github.com/shafumax/academia-azure/actions/workflows/pages.yml/badge.svg)](https://github.com/shafumax/academia-azure/actions/workflows/pages.yml)
[Versión candidata 1.0.0-rc.1](CHANGELOG.md)

**[Abrir la primera clase](https://shafumax.github.io/academia-azure/#clase/nube)** · [Probar un incidente](https://shafumax.github.io/academia-azure/#lab/restauracion) · [Informar un problema](https://github.com/shafumax/academia-azure/issues/new/choose)

**Cualquier persona puede estudiar y practicar gratis, sin registrarse ni contratar Azure.** Aprendé en español con dos rutas, fundamentos (AZ-900) y administración (AZ-104). En el simulador podés cambiar un permiso, comprobar a quién afecta y explicar por qué.

AZ-900 cubre los **57 objetivos** en once módulos ilustrados, además de dos clases introductorias. Cada módulo incorpora casos resueltos, un taller autocorregido, un reto autónomo y una evaluación. AZ-104 cubre **82 objetivos en 15 módulos**. Podés delegar acceso, investigar un bloqueo de red o comprobar una recuperación antes de rendir un simulacro que abarca los cinco dominios. [Ruta y lecturas de AZ-900](docs/teoria/AZ-900.md) · [Ruta y lecturas de AZ-104](docs/teoria/AZ-104.md)

[Abrir el aula pública](https://shafumax.github.io/academia-azure/) · [Instalar con Docker](#arranque-local) · [Ver el plan de estudios](ROADMAP.md) · [Consultar la arquitectura y las fuentes](ARCHITECTURE.md)

Proyecto educativo independiente de Microsoft. Las preguntas son originales. Los simulacros orientan el repaso y no predicen la calificación oficial. El código es público y todavía no se eligió una licencia general de reutilización.

![Pantalla inicial del aula pública con las rutas AZ-900 y AZ-104](docs/imagenes/aula-inicial.png)

<details>
<summary>Ver demostración animada de un incidente de Azure Storage</summary>

![Se localiza un informe eliminado, se restaura el original y se comprueba la lectura de Ana antes de evaluar el trabajo.](docs/imagenes/recuperacion.gif)

[Seguir los pasos en texto](docs/SIMULADOR-STORAGE.md)

</details>

## Qué experiencia necesitás

Para empezar **AZ-900** alcanza con saber usar un navegador. La primera clase introduce la nube y los modelos de servicio desde cero. Para pasar a **AZ-104**, ayuda poder explicar qué son una suscripción, un grupo de recursos y una identidad. La ruta de administración usa esos conceptos en sus primeros laboratorios. Para preparar el examen completo, Microsoft también espera familiaridad con sistemas operativos, redes, servidores y virtualización, además de experiencia con sus herramientas de administración. [Perfil oficial de AZ-104](https://learn.microsoft.com/es-es/credentials/certifications/resources/study-guides/az-104)

## Estudiar desde el navegador

Si ya conocés Azure, probá el [diagnóstico de entrada de AZ-104](https://shafumax.github.io/academia-azure/#ruta/AZ-104). Sus cinco preguntas te orientan hacia las clases de fundamentos que te conviene repasar.

El aula pública guarda tu historial en el navegador. Para pasar de la computadora al celular, abrí **Mi progreso → Continuar en otro dispositivo**, exportá el archivo y abrilo con **Importar progreso** en el destino. Guardá una copia del progreso anterior antes de reemplazarlo. El archivo incluye tus respuestas y la terminal simulada. Mantenelo privado.

El traslado es manual. Los plazos de examen siguen corriendo. Borrar los datos del sitio elimina la copia local. Docker mantiene un historial independiente en PostgreSQL.

### Probalo en cinco minutos

1. Abrí [Alta de un equipo](https://shafumax.github.io/academia-azure/#lab/alta). Creá el grupo `Equipo-Soporte` y agregá a Ana.
2. Pulsá **Comprobar miembros del grupo** o ejecutá `az ad group member list --group Equipo-Soporte` en la CLI simulada. Verificá que aparezca Ana y elegí **Evaluar mi trabajo**. La tarea solo pide membresía, así que no asignes roles de Azure.
3. Para practicar diagnóstico, probá [La aplicación dejó de leer pedidos](https://shafumax.github.io/academia-azure/#clase/az104-14/diagnostico). Reproducí el error 403 y recuperá la lectura sin permitir escrituras ni dar acceso al operador.

### Administrar máquinas virtuales

En [AZ-900 · Una VM apagada que sigue generando cargos](https://shafumax.github.io/academia-azure/#lab/ahorro), consultá la máquina de pruebas y compará qué ocurre con el cómputo y el disco al desasignarla. En [AZ-104 · Recuperar el servicio de pedidos](https://shafumax.github.io/academia-azure/#lab/capacidad), empezá como Ana. Abrí `vm-pedidos` y pulsá **Probar servicio** para investigar el fallo.

![El portal simulado muestra una VM en ejecución con 8 GiB de memoria. La prueba de Ana devuelve HTTP 503 y su perfil de lectura impide cambiar la máquina.](docs/imagenes/simulador-vm-r11.png)

Podés empezar en el portal y verificar el resultado desde la terminal. Escribí `ayuda` para consultar la sintaxis local. La [guía del simulador de VM](docs/SIMULADOR-VM.md) explica los comandos, las simplificaciones y las fuentes oficiales de esta revisión.

### Administrar Azure Storage

En [AZ-900 · Organizar documentos](https://shafumax.github.io/academia-azure/#lab/almacenamiento), elegí la redundancia de una cuenta y usá Blob Storage y Azure Files. En AZ-104, [limitá el acceso de un proveedor](https://shafumax.github.io/academia-azure/#lab/entrega) y [recuperá un informe eliminado](https://shafumax.github.io/academia-azure/#lab/restauracion). El reloj simulado permite comprobar en segundos qué pasa al vencer una firma de acceso compartido.

La [guía de Azure Storage](docs/SIMULADOR-STORAGE.md) incluye la captura del incidente, los comandos, los límites del simulador y las fuentes de Microsoft Learn.

## Arranque local

Desde la carpeta del repositorio, en Ubuntu sobre WSL2 con Docker Engine y Compose, o en PowerShell con Docker Desktop en ejecución:

```sh
docker compose up --build
```

Cuando los servicios estén listos, abrí [Academia Azure local](http://localhost:8094) en el navegador. Para detenerlos usá Ctrl+C. El volumen de PostgreSQL conserva el progreso. Usá el mismo navegador y dirección para recuperar tu perfil. El primer arranque descarga las dependencias, imágenes de contenedor y fuentes. Las lecturas externas de Microsoft Learn requieren conexión.

Para validar el proyecto con Node.js 24 instalado, ejecutá `npm ci`, `npm test` y `npm run build`. En la terminal simulada, `ayuda` muestra las operaciones implementadas y ejemplos con identificadores locales. El portal y los dos intérpretes comparten el mismo estado por intento.

### Probar desde un celular en el mismo Wi-Fi

Con el aula en ejecución y Node.js 24 instalado en Windows, abrí PowerShell en el repositorio y ejecutá `node scripts/compartir-wifi.mjs`. Abrí en el celular la dirección que imprime. El proceso comparte el aula con los equipos de la subred Wi-Fi seleccionada. Si el adaptador tiene otro nombre, pasalo como argumento. Podés detener el acceso móvil con Ctrl+C. Cada navegador guarda su propio perfil.

## Preparar AZ-900

Abrí **Rutas de aprendizaje → Fundamentos de Azure**. Para cada módulo, estudiá el esquema, predecí el resultado de los casos y contrastá tu razonamiento. En el taller podés pedir orientación. El reto autónomo te plantea otra decisión. La evaluación de módulo comprueba cada objetivo e indica qué sección repasar.

El simulacro toma 40 preguntas originales en 45 minutos de un banco independiente de 69. Incluye 11 de conceptos de nube, 16 de arquitectura y servicios y 13 de administración y gobernanza. Seis requieren seleccionar dos opciones. Podés salir y reanudar con el mismo plazo. La devolución muestra aciertos por dominio y explica todas las opciones. El porcentaje de práctica y la referencia interna del 80 % por dominio sirven para dirigir el repaso. Microsoft aplica su propia escala al examen. [Guía de AZ-900](https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/az-900) · [Evaluación de práctica y registro](https://learn.microsoft.com/es-es/credentials/certifications/azure-fundamentals/)

## Una clase de muestra

**¿Qué máquinas virtuales puede consultar Ana?** Ana pertenece al equipo de Soporte. La única asignación que le da acceso a recursos es el rol Lector que ves en el diagrama. Seguí las ramas desde la suscripción y decidí qué ocurrirá cuando intente abrir cada máquina virtual en el portal.

![La suscripción contiene dos grupos de recursos. El equipo de Ana tiene el rol Lector en Soporte, donde está la VM de Soporte. La VM de Finanzas está en el otro grupo.](docs/imagenes/alcance-rol-lector.png)

<details>
<summary><strong>Ver la solución razonada</strong></summary>

Ana puede consultar la configuración de la VM de **Soporte**. El rol Lector asignado al equipo se hereda desde el grupo de recursos hasta la máquina virtual. **Finanzas** está en otra rama de la suscripción y queda fuera de esa asignación.

Si la misma asignación se trasladara a la suscripción, alcanzaría los dos grupos. En el reto de delegación podés probar ese permiso excesivo y ver qué criterio de mínimo privilegio falla. En el incidente podés cambiar a la identidad de Ana para verificar el acceso antes y después de la reparación.

</details>

## Cómo se estudia cada módulo

Cada uno de los 139 objetivos incluye un criterio para distinguir alternativas y un caso resuelto. Probá [cuánto se sigue pagando con las VM desasignadas](https://shafumax.github.io/academia-azure/#clase/az900-01/900.01.05) o [cómo se decide qué tráfico llega al backend](https://shafumax.github.io/academia-azure/#clase/az104-12/104.12.01). La [auditoría pedagógica](docs/teoria/AUDITORIA-PEDAGOGICA.md) documenta las correcciones y sus fuentes.

Al terminar cada apartado de teoría, abrí **Comprobá lo aprendido** y respondé la pregunta de lectura. Verás la explicación de cada opción. Al pie de la clase, **Evaluación final del tema** reúne un caso distinto por objetivo. Las cuatro clases introductorias también incluyen una comprobación breve y su final.

La selección es aleatoria por perfil. Entre dos alumnos pueden coincidir preguntas. Dentro de cada perfil, lectura y final mantienen casos separados aunque se abra primero el final. Con las dos variantes actuales por objetivo, un reintento del final conserva los mismos casos de ese perfil y puede cambiar su orden. El simulacro integral utiliza su propio banco.

Los simulacros priorizan los casos que menos veces te tocaron dentro de cada dominio y tipo de pregunta. Al entregar, podés comparar tu desempeño en casos nuevos y repetidos. La **comprobación final de la ruta** reserva un caso adicional por dominio, tres en AZ-900 y cinco en AZ-104. Tiene una entrega por perfil y podés revisar las soluciones después. Es una muestra breve para orientar el repaso.

| Momento | Qué hace el estudiante |
|---|---|
| Clase teórica ilustrada | Interpreta un diagrama, una secuencia visual o una captura anotada en español y predice el resultado de una decisión. Cada clase incluye una figura explicativa. |
| Práctica guiada | Ejecuta la tarea en el entorno simulado y observa sus efectos desde el portal, Azure CLI o PowerShell. |
| Reto autónomo | Resuelve una variante con datos distintos y comprueba que la solución conserva las restricciones del caso. |
| Evaluación | Responde preguntas originales, revisa la explicación de cada opción y retoma la clase correspondiente a los errores. |

## Primera entrega y evolución

| Entrega | Alcance inicial |
|---|---|
| Ruta en español | AZ-900 cuenta con sus once módulos y dos clases introductorias. AZ-104 ofrece quince módulos y dos clases introductorias. |
| Entorno de práctica | Un inquilino, una suscripción, dos grupos de recursos, usuarios, grupos de seguridad, membresías y asignaciones de roles. Un estado compartido entre portal, CLI y PowerShell. |
| Laboratorios de acceso | Alta guiada de un equipo, delegación independiente con alcance mínimo y diagnóstico de un acceso denegado. Cada intento arranca con datos reproducibles. |
| Laboratorios de máquinas virtuales | Inventario, estado de energía, cómputo facturable, cambio de tamaño y verificación del servicio con la identidad afectada. |
| Laboratorios de Azure Storage | Redundancia, blobs privados, recursos compartidos, roles de datos, SAS de delegación de usuario y recuperación dentro de la retención. |
| Diagnósticos de administración | Seis ensayos sobre permisos heredados, acceso a blobs, intercambio de ranuras, reglas de entrada, diagnóstico de un error 403 y recuperación de pedidos. Cada intento conserva el estado y las observaciones. |
| Evaluación | AZ-900 reúne 114 preguntas para la lectura y los finales de sus 57 objetivos. AZ-104 reúne 164 para sus 82 objetivos. Sus simulacros usan bancos independientes de 69 y 97 preguntas, respectivamente. |
| Seguimiento | Perfil local, reanudación, historial de intentos, evidencia por habilidad y recomendación de repaso explicada. |
| Experiencia | Tema claro y oscuro, uso por teclado, lectura en móvil y terminal accesible. Entorno local con Docker Compose, datos en volumen y acceso desde el navegador de Windows. |

**Criterio para aprobar la primera entrega funcional.** Una persona que empieza desde cero puede completar la introducción, asignar acceso desde un cliente, comprobarlo desde otro, resolver una variante sin pistas y recuperar su progreso tras reiniciar los contenedores. La corrección debe detectar un permiso excesivo aunque haya desaparecido el error de acceso.

## Herramientas de trabajo

Microsoft Learn MCP sirve para consultar documentación oficial durante la autoría. Las skills `microsoft-docs` y `microsoft-code-reference` apoyan la revisión de conceptos y ejemplos. Git permite inspeccionar las fuentes en revisiones reproducibles. En el equipo de desarrollo se verificó Docker Engine y Compose en Ubuntu sobre WSL2. El diseño de ejecución de la academia es independiente de estas conexiones editoriales y de cualquier suscripción de Azure.

## Documentos de decisión

- [Auditoría de la versión candidata](docs/AUDITORIA-R12.md) · [Prueba piloto](docs/PILOTO.md) · [Historial de cambios](CHANGELOG.md)
- [Cómo colaborar y probar los cambios](CONTRIBUTING.md)
- [Cómo revisamos el simulacro AZ-900](docs/teoria/SIMULACRO-AZ-900.md) · [Revisión de AZ-104](docs/teoria/SIMULACRO-AZ-104.md)
- [Qué materiales de los cinco repositorios adaptaremos y qué contenidos corregiremos](docs/REUTILIZACION.md)
- [Plan teórico-práctico de AZ-900 y AZ-104, por dominio de examen](docs/PLAN-CURRICULAR.md)
- [Arquitectura, auditoría de los proyectos y reutilización](ARCHITECTURE.md)
- [Roadmap, cobertura de AZ-900 y AZ-104 y criterios de entrega](ROADMAP.md)
- [Instrucciones para trabajar en el proyecto](AGENTS.md)

Si el aula te sirvió, podés guardar el proyecto con **Star** en GitHub.
