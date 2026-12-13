import assert from "node:assert/strict";
import { chromium } from "playwright";
import { preview } from "vite";
import { AxeBuilder } from "@axe-core/playwright";
import { courses } from "../packages/learning/courses.ts";

const local = process.env.AULA_TEST_URL;
const server = local ? null : await preview({
  configFile: false,
  base: "/academia-azure/",
  build: { outDir: "dist-pages" },
  preview: { host: "127.0.0.1", port: 0 },
});
const url = local ?? server.resolvedUrls.local[0];
const browser = await chromium.launch({ channel: process.env.AULA_BROWSER || "chrome" });
const errors = [];
async function openPage(width) {
  const context = await browser.newContext({ viewport: { width, height: 900 } });
  const page = await context.newPage();
  page.setDefaultTimeout(10000);
  page.on("pageerror", (error) => errors.push(error.message));
  return page;
}
const button = (page, name) => page.getByRole("button", { name, exact: true });
const idle = (page) => page.locator('main[aria-busy="false"]').waitFor();
async function room(page, hash) {
  await page.goto(url + "#" + hash);
  await page.locator("main h1").waitFor();
  await idle(page);
}
async function checkLayout(page) {
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, page.url());
  const report = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
  for (const violation of report.violations) {
    errors.push([page.url(), violation.id, violation.nodes[0].target, violation.nodes[0].failureSummary]);
  }
}

try {
  const audit = await openPage(360);
  await room(audit, "aula");
  assert.ok(await audit.locator(".brand img").evaluate((el) => el.naturalWidth > 0));
  await audit.getByText("Saltar al contenido").focus();
  await audit.keyboard.press("Tab");
  assert.equal(await button(audit, "Menú de navegación").evaluate((el) => el === document.activeElement), true);
  await audit.keyboard.press("Enter");
  await audit.locator(".sidebar nav button:focus").waitFor();
  await audit.keyboard.press("Escape");
  await audit.locator(".mobile-toggle:focus").waitFor();
  await checkLayout(audit);
  for (const course of Object.values(courses)) {
    for (const lesson of course.units) {
      const sections = lesson.unit.sections;
      for (const topic of sections) {
        await room(audit, "clase/" + lesson.id + "/" + topic.id);
        await audit.locator('[id="tema-' + topic.id + '"]:focus').waitFor();
        assert.equal(await audit.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, topic.id);
      }
      await audit.locator('[id="tema-' + sections[0].id + '"] .criterion').waitFor();
      const issue = new URL(await audit.locator(".report-link").getAttribute("href"));
      assert.equal(issue.searchParams.get("clase"), lesson.id + "/" + sections.at(-1).id);
      assert.deepEqual(await audit.locator(".criterion h3").allTextContents(), sections.map((s) => s.criterion.title));
      assert.equal(await audit.locator(".criterion").evaluateAll((nodes) =>
        nodes.some((node) => node.scrollWidth > node.clientWidth)), false, lesson.id);
    }
  }
  await audit.context().close();
  console.log("Criterios de los 26 módulos visibles en la clase correspondiente a 360 px.");
  const vm = await openPage(360);
  const pane = vm.locator(".vm-pane");
  const machine = (name) => pane.getByRole("button", { name: new RegExp(name) });
  const actor = async (name) => {
    await vm.getByLabel("Identidad activa").selectOption(name);
    await idle(vm);
  };
  const clickVm = async (name) => {
    await button(vm, name).click();
    await idle(vm);
  };
  await room(vm, "lab/ahorro");
  await vm.getByLabel("Filtrar máquinas virtuales").fill("pruebas");
  assert.equal(await pane.locator(".vm-row").count(), 1);
  await machine("vm-pruebas").press("Enter");
  await pane.getByText(/demanda · Facturable/).waitFor();
  await clickVm("Consultar estado");
  await clickVm("Desasignar");
  await pane.getByText(/demanda · Sin cargo/).waitFor();
  await clickVm("Consultar estado");
  await checkLayout(vm);
  await clickVm("Evaluar mi trabajo");
  await button(vm, "Laboratorio resuelto").waitFor();
  await room(vm, "lab/capacidad");
  await actor("ana");
  assert.equal(await machine("vm-contable").count(), 0);
  await machine("vm-pedidos").click();
  await clickVm("Probar servicio");
  await pane.getByText(/HTTP 503/).waitFor();
  assert.equal(await button(vm, "Desasignar").isDisabled(), true);
  await actor("admin");
  await clickVm("Azure CLI");
  await vm.getByLabel("Comando", { exact: true }).fill("az vm deallocate -g rg-soporte -n vm-pedidos");
  await clickVm("Ejecutar");
  await vm.reload();
  await machine("vm-pedidos.*Desasignada").click();
  await pane.getByText("Cambiar tamaño", { exact: true }).click();
  await pane.getByRole("radio", { name: /Standard_E2s_v5/ }).check();
  await clickVm("Activar tema oscuro");
  await checkLayout(vm);
  await clickVm("Aplicar tamaño");
  await pane.getByText("16 GiB RAM").waitFor();
  await vm.setViewportSize({ width: 1280, height: 900 });
  await clickVm("PowerShell");
  await vm.getByLabel("Comando", { exact: true }).fill("Start-AzVM -ResourceGroupName rg-soporte -Name vm-pedidos");
  await clickVm("Ejecutar");
  await clickVm("Portal");
  await actor("ana");
  await clickVm("Probar servicio");
  await pane.getByText(/HTTP 200/).waitFor();
  await clickVm("Evaluar mi trabajo");
  await button(vm, "Laboratorio resuelto").waitFor();
  await checkLayout(vm);
  await vm.context().close();
  console.log("Ahorro y recuperación de VM desde portal, CLI y PowerShell con recarga y cambio de identidad.");
  const storage = await openPage(360);
  const clickStorage = async (name) => {
    await button(storage, name).click();
    await idle(storage);
  };
  const switchUser = async (name) => {
    await storage.getByLabel("Identidad activa").selectOption(name);
    await idle(storage);
  };
  const storageResult = (pattern) => storage.locator(".storage-pane [role=status]").filter({ hasText: pattern }).waitFor();
  const completeStorage = async () => {
    await clickStorage("Evaluar mi trabajo");
    await button(storage, "Laboratorio resuelto").waitFor();
  };
  await room(storage, "lab/almacenamiento");
  await storage.getByLabel("Nombre de la cuenta").fill("stcurso101");
  await storage.getByLabel("Redundancia").selectOption("Standard_ZRS");
  await checkLayout(storage);
  await clickStorage("Crear cuenta");
  await storage.getByLabel("Nombre del contenedor").fill("informes");
  await clickStorage("Crear contenedor");
  await clickStorage("Cargar blob");
  await clickStorage("Leer informe.csv");
  await storageResult(/P-204/);
  await clickStorage("Azure Files");
  await storage.getByLabel("Nombre del recurso compartido").fill("oficina");
  await clickStorage("Crear recurso compartido");
  await clickStorage("Cargar archivo");
  await clickStorage("Leer guia.txt");
  await storageResult(/Versión 3/);
  await checkLayout(storage);
  await completeStorage();
  await room(storage, "lab/entrega");
  await clickStorage("Permisos");
  await storage.getByLabel("Rol de datos").selectOption("Storage Blob Data Reader");
  await clickStorage("Asignar rol a Ana");
  await switchUser("ana");
  await clickStorage("Contenedores");
  await clickStorage("Leer informe.csv");
  await switchUser("admin");
  await clickStorage("SAS");
  await storage.getByRole("combobox", { name: "Permiso", exact: true }).selectOption("r");
  await storage.getByLabel("Protocolo").selectOption("https");
  await storage.getByLabel("Vencimiento").selectOption("60");
  await clickStorage("Emitir SAS");
  await clickStorage("Probar lectura");
  await storageResult(/HTTP 200/);
  await clickStorage("Probar escritura");
  await storageResult(/HTTP 403/);
  await clickStorage("Activar tema oscuro");
  await checkLayout(storage);
  await clickStorage("Avanzar 1 hora");
  await storage.reload();
  await clickStorage("SAS");
  await clickStorage("Probar lectura");
  await storageResult(/SAS vencida/);
  await completeStorage();
  await storage.setViewportSize({ width: 1280, height: 900 });
  await room(storage, "lab/restauracion");
  await clickStorage("Incluir eliminados");
  await storageResult(/5 días restantes/);
  await checkLayout(storage);
  await clickStorage("Restaurar informe.csv");
  await switchUser("ana");
  await clickStorage("PowerShell");
  await storage.getByLabel("Comando", { exact: true }).fill("Get-AzStorageBlobContent -Context $ctx -Container informes -Blob informe.csv -Destination informe.csv");
  await clickStorage("Ejecutar");
  await completeStorage();
  await storage.context().close();
  console.log("Azure Storage · Blob, Files, roles, vencimiento de SAS y recuperación verificados.");
  const access = await openPage(360);
  const identity = async (user) => {
    await access.getByLabel("Identidad activa").selectOption(user);
    await idle(access);
  };
  const enter = async (cmd) => {
    const input = access.getByLabel("Comando", { exact: true });
    await input.fill(cmd);
    await input.press("Enter");
    await idle(access);
    await access.locator(".terminal pre").filter({ hasText: cmd }).last().waitFor();
  };
  for (const scenario of ["delegacion", "incidente"]) {
    await room(access, "lab/" + scenario);
    await button(access, "Azure CLI").click();
    await idle(access);
    if (scenario === "incidente") {
      await identity("ana");
      await enter("az group show --name rg-soporte");
      await identity("admin");
      await enter("az role assignment delete --assignee Equipo-Soporte --role Reader --scope /subscriptions/academia/resourceGroups/rg-finanzas");
    }
    await enter("az role assignment create --assignee Equipo-Soporte --role Reader --scope /subscriptions/academia/resourceGroups/rg-soporte");
    await identity("ana");
    await button(access, "PowerShell").click();
    await idle(access);
    await enter("Get-AzResourceGroup -Name rg-soporte");
    await enter("Get-AzResourceGroup -Name rg-finanzas");
    await button(access, "Evaluar mi trabajo").click();
    await button(access, "Laboratorio resuelto").waitFor();
  }
  await access.context().close();
  console.log("Delegación e incidente resueltos desde ambas terminales.");
  const page = await openPage(360);
  await room(page, "clase/az900-01/900.01.05");
  const price = page.locator(".cost-model");
  await price.getByText(/24 de cómputo.*32 unidades/).waitFor();
  const hours = price.getByRole("slider", { name: "Horas asignadas por VM" });
  await hours.press("Home");
  await price.getByText(/0 de cómputo.*8 unidades/).waitFor();
  await checkLayout(page);
  await button(page, "Activar tema oscuro").click();
  await page.locator('html[data-theme="dark"]').waitFor();
  await hours.press("ArrowRight");
  await price.getByText(/6 de cómputo.*14 unidades/).waitFor();
  await checkLayout(page);
  await button(page, "Activar tema claro").click();
  await idle(page);
  for (const label of ["Pago por uso", "Desasignar VM", "Conservar datos y presupuestar almacenamiento"]) {
    const select = page.locator(".workshop-fields select").filter({ has: page.getByText(label, { exact: true }) });
    await select.selectOption({ label });
    await idle(page);
  }
  await button(page, "Validar configuración").click();
  await page.getByRole("heading", { name: "Configuración resuelta" }).waitFor();
  await button(page, "Integrar la planta privada con una aplicación en nube pública").click();
  await page.getByText(/Decisión correcta/).first().waitFor();
  await room(page, "clase/az900-09/900.09.01");
  await page.locator(".criterion").filter({ hasText: "Microsoft está trasladando" }).waitFor();
  console.log("Costos, teclado, taller, reto y actualización de Purview.");
  await room(page, "clase/az104-11/104.11.01");
  const subnet = page.locator(".concept");
  await button(subnet, "/26").press("Enter");
  await subnet.getByText(/59 utilizables/).waitFor();
  await checkLayout(page);
  await button(page, "Activar tema oscuro").click();
  await page.locator('html[data-theme="dark"]').waitFor();
  await button(subnet, "/28").click();
  await subnet.getByText(/11 utilizables/).waitFor();
  await checkLayout(page);
  await room(page, "clase/az104-02/104.02.02");
  await page.locator(".concept img").waitFor();
  await checkLayout(page);
  await room(page, "clase/az900-06/900.06.03");
  await button(page, "ZRS").click();
  await page.getByText(/conserva todas las copias/).waitFor();
  await checkLayout(page);
  const reading = page.locator('[id="tema-900.06.03"] .page-check');
  await button(reading, "Abrir pregunta de lectura").click();
  const prompt = await reading.locator(":scope > p").innerText();
  await reading.locator(".actions button").first().click();
  await reading.getByRole("status").locator("b").first().waitFor();
  await button(page, "Evaluación final del tema").click();
  const items = page.locator(".exam-item");
  await items.first().waitFor();
  assert.ok(!(await items.locator("h3").allTextContents()).includes(prompt));
  await items.first().getByRole("radio").first().click();
  await items.first().locator("input:checked").waitFor();
  await page.reload();
  await items.first().locator("input:checked").waitFor();
  await button(page, "Entregar evaluación").click();
  await button(page, "Entregar con preguntas sin responder").click();
  await page.getByRole("heading", { name: "Resultados del intento" }).waitFor();
  console.log("Lectura, mapas, teclado, ambos temas y reanudación a 360 px.");

  await page.setViewportSize({ width: 1280, height: 900 });
  await room(page, "lab/alta");
  await page.getByLabel("Nuevo grupo", { exact: true }).fill("equipo-soporte");
  await button(page, "Crear grupo").click();
  await page.locator('select option[value="equipo-soporte"], select option:text-is("equipo-soporte")').first().waitFor({ state: "attached" });
  await button(page, "Agregar miembro").click();
  await idle(page);
  await button(page, "Evaluar mi trabajo").click();
  await page.getByText(/último cambio · Pendiente/).waitFor();
  for (const [shell, command] of [
    ["Azure CLI", "az ad group member list --group Equipo-Soporte"],
    ["PowerShell", "Get-AzADGroupMember -GroupDisplayName Equipo-Soporte"],
  ]) {
    await button(page, shell).click();
    const input = page.getByRole("textbox", { name: "Comando", exact: true });
    await input.fill(command);
    await input.press("Enter");
    await page.locator("pre").filter({ hasText: command }).filter({ hasText: "ana" }).waitFor();
  }
  await button(page, "Portal").click();
  await button(page, "Comprobar miembros del grupo").click();
  await page.locator("pre.output").filter({ hasText: /^ana$/ }).waitFor();
  await button(page, "Evaluar mi trabajo").click();
  await button(page, "Laboratorio resuelto").waitFor();
  await page.reload();
  await button(page, "Laboratorio resuelto").waitFor();
  console.log("Alta verificada en portal, CLI y PowerShell.");

  for (const [moduleId, values] of [["02","11"], ["04","11"], ["10","11"], ["12","211"], ["14","111"], ["15","12"]]) {
    await room(page, "clase/az104-" + moduleId + "/diagnostico");
    const incident = page.locator("#tema-diagnostico");
    await button(incident, "Iniciar diagnóstico").click();
    await idle(page);
    const diagnose = incident.getByRole("button", { name: /^Diagnóstico inicial/ });
    if (await diagnose.isVisible()) {
      await diagnose.click();
      await idle(page);
    }
    for (const [index, field] of (await incident.locator("select").all()).entries())
      await field.selectOption(values[index]);
    await button(incident, "Aplicar configuración").click();
    await idle(page);
    for (const probe of await incident.getByRole("button", { name: /^Probar:/ }).all()) {
      await probe.click();
      await idle(page);
    }
    await incident.getByText("Servicio validado con todas las sondas.").waitFor();
  }
  console.log("Los seis diagnósticos se resolvieron con todas sus sondas.");
  await room(page, "ruta/AZ-104");
  await button(page, "Diagnóstico de entrada · 5 preguntas").click();
  await items.first().waitFor();
  assert.equal(await items.count(), 5);
  await room(page, "ruta/AZ-900");
  await button(page, "Abrir simulacro integral").click();
  await page.getByText(/Tiempo restante/).waitFor();
  const first = await items.first().locator("h3").innerText();
  await page.reload();
  assert.equal(await items.first().locator("h3").innerText(), first);
  await button(page, "Entregar evaluación").click();
  await button(page, "Entregar con preguntas sin responder").click();
  await page.getByText(/0 aciertos de 40/).waitFor();
  await room(page, "progreso");
  const transfer = page.getByText("Continuar en otro dispositivo", { exact: true });
  if (new URL(url).pathname.includes("/academia-azure/")) {
    await transfer.click();
    const downloading = page.waitForEvent("download");
    await button(page, "Exportar progreso").click();
    const download = await downloading;
    const mobile = await openPage(360);
    await room(mobile, "progreso");
    await mobile.getByText("Continuar en otro dispositivo", { exact: true }).click();
    await checkLayout(mobile);
    await mobile.getByLabel("Importar progreso").setInputFiles({
      name: "incompleto.json", mimeType: "application/json", buffer: Buffer.from("{}"),
    });
    await mobile.getByText(/Copia incompleta o incompatible/).waitFor();
    mobile.once("dialog", (dialog) => dialog.dismiss());
    await mobile.getByLabel("Importar progreso").setInputFiles(await download.path());
    await button(mobile, "Exportar progreso").click({ trial: true });
    assert.equal(await mobile.getByText(/Resuelto · 0 pistas/).count(), 0);
    mobile.once("dialog", (dialog) => dialog.accept());
    await mobile.getByLabel("Importar progreso").setInputFiles(await download.path());
    await mobile.getByText(/Resuelto · 0 pistas/).waitFor();
    await room(mobile, "lab/alta");
    await button(mobile, "Laboratorio resuelto").waitFor();
    console.log("Progreso restaurado en un navegador independiente.");
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
  await server?.close();
}
