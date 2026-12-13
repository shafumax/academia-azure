import assert from "node:assert/strict";
import test from "node:test";
import { apply, grade, initialCloud, type Cloud } from "../packages/simulation.ts";
import { dataRoles, storageScope, utc } from "../packages/storage.ts";
import { examples, parse, runCommand } from "../packages/commands.ts";
import { catalog, change } from "../packages/learning/learning.ts";
import { readBackup } from "../packages/learning/backup.ts";
import { emptyProfile } from "../packages/model.ts";

const account = "stacademia01";
const folder = "--account-name " + account + " --container-name informes --auth-mode login";
const file = { name: "informes", file: "informe.csv" };
const pass = (c: Cloud) => grade(c, c.storage!.scenario).every((check) => check.ok);
const sas = { kind: "st-sas", ...file, mode: "r", https: true, expiry: utc(60) };
const grant = { kind: "st-grant", member: "ana", role: dataRoles[0], scope: storageScope(account, file.name) };
const read = { kind: "st-read", ...file };

test("Blob y Files · las dos consolas comparten la cuenta del portal y exigen verificar las cargas", () => {
  const c = initialCloud("almacenamiento");
  const create = "az storage account create --name " + account + " --resource-group rg-soporte --location eastus --sku Standard_ZRS --kind StorageV2";
  assert.match(runCommand(c, "ana", "cli", create), /AuthorizationFailed/);
  assert.match(runCommand(c, "admin", "cli", create.replace(account, "Mi_Cuenta")), /24/);
  assert.match(runCommand(c, "admin", "cli", create), /Cuenta creada/);
  assert.match(runCommand(c, "admin", "ps", "New-AzStorageContainer -Name informes -Context $ctx"), /privado/);
  assert.match(runCommand(c, "admin", "cli", "az storage blob upload " + folder + " --name informe.csv --file informe.csv"), /completada/);
  assert.match(runCommand(c, "admin", "ps", "New-AzRmStorageShare -ResourceGroupName rg-soporte -StorageAccountName " + account + " -Name oficina"), /creado/);
  assert.match(runCommand(c, "admin", "cli", "az storage file upload --account-name " + account + " --share-name oficina --path guia.txt --source guia.txt"), /completada/);
  assert.match(apply(c, "admin", read), /P-204/);
  assert.equal(pass(c), false);
  const download = "Get-AzStorageFileContent -Context $ctxFiles -ShareName oficina -Path guia.txt -Destination guia.txt";
  assert.match(runCommand(c, "ana", "ps", download), /AuthorizationPermissionMismatch/);
  assert.match(runCommand(c, "admin", "ps", download), /Versión 3/);
  assert.equal(pass(c), true);
  for (const sku of ["Standard_LRS", "Standard_GRS"] as const) {
    const wrong = structuredClone(c);
    wrong.storage!.account!.sku = sku;
    assert.equal(pass(wrong), false);
  }
  apply(c, "admin", sas);
  assert.equal(pass(c), false);
});

function probe(c: Cloud) {
  assert.match(runCommand(c, "admin", "cli", "probar-sas leer"), /HTTP 200/);
  const write = runCommand(c, "admin", "ps", "probar-sas escribir");
  assert.equal(pass(c), false);
  runCommand(c, "admin", "cli", "avanzar 60");
  return write;
}
test("entrega · Reader no da datos, la SAS exige dos pruebas antes y una tras vencer", () => {
  const c = initialCloud("entrega");
  assert.match(runCommand(c, "ana", "ps", "Get-AzStorageAccount -Name stacademia01 -ResourceGroupName rg-soporte"), /StorageV2/);
  assert.match(apply(c, "ana", read), /AuthorizationPermissionMismatch/);
  assert.match(apply(c, "ana", grant), /AuthorizationFailed/);
  assert.match(runCommand(c, "admin", "cli", 'az role assignment create --assignee ana --role "Storage Blob Data Reader" --scope ' + grant.scope), /asignado/);
  assert.match(apply(c, "ana", read), /P-204/);
  assert.match(apply(c, "ana", { ...file, kind: "st-delete" }), /AuthorizationPermissionMismatch/);
  assert.match(apply(c, "luis", read), /AuthorizationPermissionMismatch/);
  assert.match(runCommand(c, "admin", "cli", "az storage blob generate-sas " + folder +
    " --name informe.csv --permissions r --expiry 2030-04-10T11:00Z --as-user --https-only"), /emitida/);
  assert.match(probe(c), /403/);
  assert.match(runCommand(c, "admin", "cli", "probar-sas leer", true), /403/);
  assert.equal(pass(c), false);
  assert.match(runCommand(c, "admin", "ps", "probar-sas leer"), /vencida/);
  assert.equal(pass(c), true);
  apply(c, "admin", { kind: "member", name: "Equipo-Soporte", member: "luis" });
  assert.equal(pass(c), false);
});

test("entrega · rechaza permisos de escritura, cuenta completa, HTTP, blob equivocado y plazo excesivo", () => {
  for (const wrong of [{ role: dataRoles[1] }, { scope: storageScope(account) }, { mode: "rw" },
    { https: false }, { file: "reserva.csv" }, { expiry: utc(120) }]) {
    const c = initialCloud("entrega");
    apply(c, "admin", { ...grant, ...wrong });
    apply(c, "ana", read);
    apply(c, "admin", { ...sas, ...wrong });
    probe(c);
    if ("expiry" in wrong) runCommand(c, "admin", "ps", "avanzar 60");
    runCommand(c, "admin", "ps", "probar-sas leer");
    assert.equal(pass(c), false, JSON.stringify(wrong));
  }
});

test("cambiar el rol invalida la lectura previa y una SAS nueva reemplaza las sondas anteriores", () => {
  const c = initialCloud("entrega");
  apply(c, "admin", grant);
  apply(c, "ana", read);
  apply(c, "admin", sas);
  runCommand(c, "admin", "cli", "probar-sas leer");
  runCommand(c, "admin", "ps", "New-AzStorageBlobSASToken -Context $ctx -Container informes -Blob informe.csv -Protocol HttpsOnly -Permission r -ExpiryTime " + utc(60));
  assert.equal(c.storage!.sas!.read, false);
  probe(c);
  runCommand(c, "admin", "cli", "probar-sas leer");
  assert.equal(pass(c), true);
  runCommand(c, "admin", "ps", 'Remove-AzRoleAssignment -ObjectId ana -RoleDefinitionName "Storage Blob Data Reader" -Scope ' + grant.scope);
  apply(c, "admin", grant);
  assert.equal(pass(c), false);
  apply(c, "ana", read);
  assert.equal(pass(c), true);
});

test("recuperación · requiere diagnóstico, original, lectura posterior de Ana y segundo objeto intacto", () => {
  const c = initialCloud("restauracion");
  assert.match(apply(c, "ana", read), /BlobNotFound/);
  assert.match(runCommand(c, "admin", "ps", "restaurar informes informe.csv"), /Primero/);
  assert.match(runCommand(c, "admin", "ps", "Get-AzStorageBlob -Container informes -Context $ctx -IncludeDeleted"), /5 días/);
  assert.match(runCommand(c, "admin", "cli", "az storage blob undelete " + folder + " --name informe.csv"), /restaurado/);
  apply(c, "admin", read);
  assert.equal(pass(c), false);
  assert.match(apply(c, "ana", read), /P-204/);
  assert.equal(pass(c), true);
  apply(c, "admin", { kind: "st-delete", name: "informes", file: "reserva.csv" });
  assert.equal(pass(c), false);
});

test("vencida la retención, reemplazar el informe y restaurar la copia no recupera el original", () => {
  const c = initialCloud("restauracion");
  const list = () => runCommand(c, "admin", "cli", "az storage blob list " + folder + " --include d");
  for (let day = 0; day < 4; day++) runCommand(c, "admin", "cli", "avanzar 1440");
  assert.match(list(), /informe.csv/);
  runCommand(c, "admin", "cli", "avanzar 1440");
  assert.doesNotMatch(list(), /informe.csv/);
  apply(c, "admin", { ...file, kind: "st-upload" });
  apply(c, "admin", { ...file, kind: "st-delete" });
  list();
  runCommand(c, "admin", "ps", "restaurar informes informe.csv");
  apply(c, "ana", read);
  assert.equal(pass(c), false);
});

test("ayuda de ambas terminales, parámetros locales y aislamiento de otros escenarios", () => {
  const c = initialCloud("entrega");
  for (const shell of ["ps", "cli"] as const) {
    for (const line of examples(shell, false, undefined, c.storage))
      if (!line.includes(" · ")) assert.doesNotThrow(() => parse(line, shell), line);
    assert.doesNotMatch(runCommand(c, "admin", shell, "ayuda", true), /generate-sas|New-AzStorage|avanzar/);
  }
  assert.match(apply(initialCloud("alta"), "admin", read), /laboratorio de almacenamiento/);
  assert.throws(() => parse("New-AzStorageContainer -Name demo -Context $ctxFiles", "ps"));
  assert.throws(() => parse("az storage blob list " + folder.replace("login", "key"), "cli"));
  assert.throws(() => parse("az storage blob download " + folder + " --name informe.csv --file otro.csv", "cli"));
  assert.match(apply(c, "admin", { ...sas, expiry: utc(0) }), /UTC/);
  assert.match(apply(c, "admin", { ...sas, expiry: utc(10081) }), /UTC/);
  assert.match(apply(c, "ana", { kind: "st-advance", mode: "60" }), /AuthorizationFailed/);
  assert.equal(c.storage!.minutes, 0);
});

test("la copia conserva SAS y reloj, aísla reintentos y admite intentos de revisión 11", () => {
  const p = emptyProfile();
  change(p, { type: "lab", value: "alta" });
  p.attempts[0].contentVersion = 11;
  const restore = () => readBackup(JSON.stringify({ format: "academia-azure/1", revision: catalog.version, profile: p }), catalog);
  assert.deepEqual(restore(), p);
  change(p, { type: "lab", value: "entrega" });
  const id = p.attempts[1].id;
  change(p, { type: "operation", id, op: sas });
  change(p, { type: "command", id, value: "avanzar 60" });
  const restored = restore();
  assert.deepEqual(restored, p);
  change(restored, { type: "lab", value: "entrega", mode: "nuevo" });
  assert.equal(restored.attempts[1].cloud.storage!.minutes, 60);
  assert.equal(restored.attempts[2].cloud.storage!.minutes, 0);
  assert.equal(restored.attempts[2].cloud.storage!.sas, undefined);
  p.attempts[1].cloud.storage!.containers = [];
  assert.throws(restore);
});
