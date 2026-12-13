# Colaborar con Academia Azure

[Informá un error en una clase o en el simulador](https://github.com/shafumax/academia-azure/issues/new/choose). El informe es público. Para participar en la validación podés seguir el [guion de la prueba piloto](docs/PILOTO.md).

Para informar de un problema, indicá la ruta, el módulo, los pasos, el resultado esperado y el observado. Si afecta al móvil, agregá el navegador, el ancho aproximado y el tema. Evitá adjuntar perfiles exportados, credenciales o capturas con información privada.

## Cambios educativos

1. Ubicá el objetivo en la matriz de [AZ-900](docs/teoria/AZ-900.md) o [AZ-104](docs/teoria/AZ-104.md). Incluí la fuente de Microsoft Learn y la fecha de consulta.
2. Explicá el criterio de decisión en la clase y acompañalo de una figura legible con texto alternativo. Agregá un caso práctico y explicá cada opción de la evaluación. Usá preguntas originales.
3. Conservá cada pregunta publicada con sus opciones y clave en el histórico cuando la sustituyas. Asigná otro identificador a la revisión y probá que un intento anterior todavía se corrige.
4. Seguí las [reglas de autoría y procedencia](AGENTS.md). Para un laboratorio, probá la solución mínima, una insuficiente y otra con permisos excesivos.

## Pruebas locales

Usá Node.js 24 y Chrome. En Windows podés ejecutar los comandos desde PowerShell con `npm.cmd`. Desde la raíz del repositorio ejecutá lo siguiente.

```sh
npm ci
npm test
npm run build
npm run build:pages
npm run test:aula
```

El último comando sirve la compilación de Pages en la máquina local, abre perfiles de prueba aislados y comprueba interacción, reanudación, traslado y una selección de reglas de accesibilidad. Para probar el servidor con PostgreSQL, iniciá `docker compose up -d --build` y ejecutá `AULA_TEST_URL=http://localhost:8094/ npm run test:aula` en Bash. En PowerShell configurá primero `$env:AULA_TEST_URL='http://localhost:8094/'`. Al terminar, quitá la variable con `Remove-Item Env:AULA_TEST_URL`. Este recorrido crea perfiles de prueba en la base local.

Al proponer el cambio, indicá qué probaste y qué falta validar. Revisá también el flujo con teclado, lector de pantalla y un celular físico en ambos temas.

## Restauración de PostgreSQL

Con el servicio `db` activo, evitá escrituras simultáneas. Ejecutá desde Bash o WSL2.

```sh
tr -d '\r' < scripts/verificar-restauracion.sh | docker compose exec -T db sh
```

El script crea una base temporal, restaura allí el volcado, compara cantidades y resúmenes de contenido de `profiles` y `receipts` y elimina la base temporal al salir. El original se conserva. La prueba no deja un archivo de respaldo permanente.
