---
name: auditoria-academia-azure
description: Revisa Academia Azure cuando se pide un chequeo general o previo a una publicación de las rutas AZ-900 y AZ-104. Relaciona lo que aprende el alumno con el comportamiento de los simuladores y la persistencia de sus intentos.
---

# Auditoría de Academia Azure

Leé `AGENTS.md` en la raíz y registrá el commit revisado. Ajustá la profundidad a la solicitud. En una revisión general, indicá qué parte de cada ruta comprobaste y qué parte quedó pendiente.

## Contenido y evaluación

Contrastá las matrices `docs/teoria/AZ-900.md` y `docs/teoria/AZ-104.md` con las guías oficiales vigentes. Seguí los identificadores desde la matriz hasta la teoría ilustrada, la práctica, la pregunta y el enlace de repaso. En cada caso revisado, ubicá el dato que permite descartar la segunda opción más defendible. Si la clase omite ese dato, citá el enunciado y la sección que debe enseñarlo. Usá Microsoft Learn para verificar el comportamiento del servicio y registrar la fecha de consulta.

Para los simulacros, compará el banco activo con la distribución que realmente sortea el motor. Buscá pistas como longitud o posición de la clave. Ponderá por dominio y por tipo de respuesta, incluida la selección múltiple. Informá la dificultad observada con alumnos solo cuando existan datos que la sustenten.

## Recorrido del alumno

Con un perfil de prueba, recorré clase, práctica, reto y evaluación. En el navegador comprobá escritura y envío en las terminales, uso con teclado, lectura de los diagramas en móvil y contraste en ambos temas. Registrá qué se probó con lector de pantalla cuando corresponda. Contrastá el recorrido en Docker con el de Pages. El primero conserva perfiles en PostgreSQL y el segundo en IndexedDB.

Seguí una operación de administración desde Portal, CLI y PowerShell hasta el estado del simulador. Verificá el permiso efectivo y la calificación de una solución válida, una insuficiente y una excesiva. Cuando se revise el historial, reanudá un intento de una revisión anterior y contrastá enunciados, selecciones, vencimiento y corrección.

## Evidencia técnica e informe

Ejecutá las pruebas y compilaciones definidas en `package.json` para los modos revisados. En la revisión de seguridad, inspeccioná en el código el tratamiento de entradas, la separación de perfiles y qué datos entrega cada modo al navegador. Tené en cuenta que Pages distribuye un simulador local y Docker incorpora una API.

Ordená los hallazgos por impacto en el alumno. Para cada uno, identificá el archivo u objetivo, el comportamiento esperado, la evidencia observada, cómo repetir la comprobación y una corrección concreta. Si la cobertura fue por muestreo, indicá módulos, preguntas y recorridos examinados. Una prueba automática aprobada y una tarea completada en la interfaz son evidencias distintas.
