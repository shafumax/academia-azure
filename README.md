# Academia Azure

Aprendé a administrar Microsoft Azure en español, con dos rutas: fundamentos (AZ-900) y administración (AZ-104). La academia propone un entorno local donde podés cambiar un permiso, comprobar a quién afecta y explicar por qué. Los laboratorios están pensados para funcionar sin suscripción de Azure.

El MVP incluye cuatro clases ilustradas, prácticas de decisión, tres laboratorios de administración, pruebas por ruta y seguimiento local. El temario planificado se puede consultar dentro del aula y en las matrices con lecturas oficiales. [AZ-900 · 57 objetivos](docs/teoria/AZ-900.md) · [AZ-104 · 82 objetivos](docs/teoria/AZ-104.md)

[Probar el aula](#arranque-local) · [Ver el plan de estudios](ROADMAP.md) · [Consultar la arquitectura y las fuentes](ARCHITECTURE.md)

![Pantalla inicial del aula local con las rutas AZ-900 y AZ-104 y el acceso a los laboratorios](docs/imagenes/aula-inicial.png)

## Qué experiencia necesitás

Para empezar **AZ-900** alcanza con saber usar un navegador. La primera clase introduce la nube y los modelos de servicio desde cero. Para pasar a **AZ-104**, ayuda poder explicar qué son una suscripción, un grupo de recursos y una identidad. La ruta de administración usa esos conceptos en sus primeros laboratorios. Para preparar el examen completo, Microsoft también espera familiaridad con sistemas operativos, redes, servidores y virtualización, además de experiencia con sus herramientas de administración. [Perfil oficial de AZ-104](https://learn.microsoft.com/es-es/credentials/certifications/resources/study-guides/az-104)

## Arranque local

Desde la carpeta del repositorio, en Ubuntu sobre WSL2 con Docker Engine y Compose, o en PowerShell con Docker Desktop en ejecución:

```sh
docker compose up --build
```

Cuando los servicios estén listos, abrí [Academia Azure local](http://localhost:8094) en el navegador. Para detenerlos usá Ctrl+C. El volumen de PostgreSQL conserva el progreso. Usá el mismo navegador y dirección para recuperar tu perfil. El primer arranque descarga las dependencias, imágenes de contenedor y fuentes. Las lecturas externas de Microsoft Learn requieren conexión.

Para validar el proyecto con Node.js 24 instalado, ejecutá `npm ci`, `npm test` y `npm run build`. En la terminal simulada, `ayuda` muestra las operaciones implementadas y ejemplos con identificadores locales. El portal y los dos intérpretes comparten el mismo estado por intento.

### Probar desde un celular en el mismo Wi-Fi

Con el aula en ejecución y Node.js 24 instalado en Windows, abrí PowerShell en el repositorio y ejecutá `node scripts/compartir-wifi.mjs`. Abrí en el celular la dirección que imprime. El proceso comparte el aula con los equipos de la subred Wi-Fi seleccionada. Si el adaptador tiene otro nombre, pasalo como argumento. Podés detener el acceso móvil con Ctrl+C. Cada navegador guarda su propio perfil.

## Una clase de muestra

**¿Qué máquinas virtuales puede consultar Ana?** Ana pertenece al equipo de Soporte. La única asignación que le da acceso a recursos es el rol Lector que ves en el diagrama. Seguí las ramas desde la suscripción y decidí qué ocurrirá cuando intente abrir cada máquina virtual en el portal.

![La suscripción contiene dos grupos de recursos. El equipo de Ana tiene el rol Lector en Soporte, donde está la VM de Soporte. La VM de Finanzas está en el otro grupo.](docs/imagenes/alcance-rol-lector.png)

<details>
<summary><strong>Ver la solución razonada</strong></summary>

Ana puede consultar la configuración de la VM de **Soporte**. El rol Lector asignado al equipo se hereda desde el grupo de recursos hasta la máquina virtual. **Finanzas** está en otra rama de la suscripción y queda fuera de esa asignación.

Si la misma asignación se trasladara a la suscripción, alcanzaría los dos grupos. En el reto de delegación podés probar ese permiso excesivo y ver qué criterio de mínimo privilegio falla. En el incidente podés cambiar a la identidad de Ana para verificar el acceso antes y después de la reparación.

</details>

## Cómo se estudia cada módulo

| Momento | Qué hace el estudiante |
|---|---|
| Clase teórica ilustrada | Interpreta un diagrama, una secuencia visual o una captura anotada en español y predice el resultado de una decisión. Cada clase incluye una figura explicativa. |
| Práctica guiada | Ejecuta la tarea en el entorno simulado y observa sus efectos desde el portal, Azure CLI o PowerShell. |
| Reto autónomo | Resuelve una variante con datos distintos y comprueba que la solución conserva las restricciones del caso. |
| Evaluación | Responde preguntas originales, revisa la explicación de cada opción y retoma la clase correspondiente a los errores. |

## Alcance del MVP

| Entrega | Alcance inicial |
|---|---|
| Ruta en español | Dos clases ilustradas de AZ-900 sobre fundamentos y jerarquía, y dos de AZ-104 sobre Entra ID y RBAC, conectadas con las clases prácticas del módulo. Cada concepto evaluado tiene explicación, ejemplo y fuente. |
| Entorno de práctica | Un inquilino, una suscripción, dos grupos de recursos, usuarios, grupos de seguridad, membresías y asignaciones de roles. Un estado compartido entre portal, CLI y PowerShell. |
| Tres laboratorios | Alta guiada de un equipo, delegación independiente con alcance mínimo y diagnóstico de un acceso denegado. Cada intento arranca con datos reproducibles. |
| Evaluación | Pruebas de módulo y práctica cronometrada con preguntas originales identificadas por ruta. Cada simulacro integral llegará al cubrir los dominios de su examen: tres en AZ-900 y cinco en AZ-104. |
| Seguimiento | Perfil local, reanudación, historial de intentos, evidencia por habilidad y recomendación de repaso explicada. |
| Experiencia | Tema claro y oscuro, uso por teclado, lectura en móvil y terminal accesible. Entorno local con Docker Compose, datos en volumen y acceso desde el navegador de Windows. |

**Criterio para aprobar la primera entrega funcional.** Una persona que empieza desde cero puede completar la introducción, asignar acceso desde un cliente, comprobarlo desde otro, resolver una variante sin pistas y recuperar su progreso tras reiniciar los contenedores. La corrección debe detectar un permiso excesivo aunque haya desaparecido el error de acceso.

## Herramientas de trabajo

Microsoft Learn MCP sirve para consultar documentación oficial durante la autoría. Las skills `microsoft-docs` y `microsoft-code-reference` apoyan la revisión de conceptos y ejemplos. Git permite inspeccionar las fuentes en revisiones reproducibles. En el equipo de desarrollo se verificó Docker Engine y Compose en Ubuntu sobre WSL2. El diseño de ejecución de la academia es independiente de estas conexiones editoriales y de cualquier suscripción de Azure.

## Documentos de decisión

- [Qué materiales de los cinco repositorios adaptaremos y qué contenidos corregiremos](docs/REUTILIZACION.md)
- [Plan teórico-práctico de AZ-900 y AZ-104, por dominio de examen](docs/PLAN-CURRICULAR.md)
- [Arquitectura, auditoría de los proyectos y reutilización](ARCHITECTURE.md)
- [Roadmap, cobertura de AZ-900 y AZ-104 y criterios de entrega](ROADMAP.md)
- [Instrucciones para trabajar en el proyecto](AGENTS.md)

Si esta muestra te sirvió y querés volver para seguir el desarrollo, podés guardar el proyecto con **Star** en GitHub.
