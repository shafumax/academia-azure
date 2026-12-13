import assert from "node:assert/strict";
import test from "node:test";
import { apply, canAccess, grade, initialCloud, resourceScope, support, team } from "../packages/simulation.ts";
import { runCommand, parse } from "../packages/commands.ts";
import { catalog, change } from "../packages/learning/learning.ts";
import { readBackup } from "../packages/learning/backup.ts";
import { emptyProfile } from "../packages/model.ts";

const cli = "-g rg-soporte -n vm-pedidos";
const ps = "-ResourceGroupName rg-soporte -Name vm-pedidos";
const probe = "probar vm-pedidos";
const update = '$vm = Get-AzVM ' + ps +
  '; $vm.HardwareProfile.VmSize = "Standard_E2s_v5"; Update-AzVM -ResourceGroupName rg-soporte -VM $vm';

test("una VM apagada aún factura y desasignarla exige verificar el resultado", () => {
  const c = initialCloud("ahorro");
  const target = { name: "vm-pruebas", target: support };
  const pass = () => grade(c, "ahorro").every((item) => item.ok);
  assert.match(apply(c, "admin", { ...target, kind: "vm-deallocate" }), /Primero/);
  const before = JSON.parse(apply(c, "admin", { ...target, kind: "vm-show" }));
  assert.equal(before.computoFacturable, true);
  assert.equal(pass(), false);
  runCommand(c, "admin", "ps", "Stop-AzVM -Name vm-pruebas -ResourceGroupName rg-soporte -Force");
  assert.equal(pass(), false);
  const after = JSON.parse(runCommand(c, "admin", "cli", "az vm show -d -n vm-pruebas -g rg-soporte"));
  assert.equal(after.computoFacturable, false);
  assert.equal(after.discoGiB, before.discoGiB);
  assert.ok(pass());
  apply(c, "admin", { ...target, kind: "vm-start" });
  runCommand(c, "admin", "ps", "Stop-AzVM -Name vm-pruebas -ResourceGroupName rg-soporte -StayProvisioned -Force");
  assert.equal(c.fleet!.items[0].power, "stopped");
  assert.equal(pass(), false);
});

for (const size of ["Standard_D4s_v5", "Standard_E2s_v5", "Standard_D8s_v5"]) {
  test("capacidad y mínimo privilegio · " + size, () => {
    const c = initialCloud("capacidad");
    const pass = () => grade(c, "capacidad").every((check) => check.ok);
    const admin = (cmd: string) => runCommand(c, "admin", "cli", cmd);
    assert.match(admin("az vm deallocate " + cli), /Ana/);
    assert.match(runCommand(c, "ana", "cli", probe), /503/);
    assert.match(runCommand(c, "ana", "cli", "az vm deallocate " + cli), /AuthorizationFailed/);
    assert.match(admin("az vm resize " + cli + " --size " + size), /clúster/);
    admin("az vm deallocate " + cli);
    if (size === "Standard_E2s_v5") runCommand(c, "admin", "ps", update);
    else admin("az vm resize " + cli + " --size " + size);
    assert.equal(c.fleet!.items[1].size, size);
    runCommand(c, "admin", "ps", "Start-AzVM " + ps);
    assert.match(admin(probe), /200/);
    assert.equal(pass(), false);
    assert.match(apply(c, "ana", { kind: "vm-test", name: "vm-pedidos", target: support }), /200/);
    assert.equal(pass(), size !== "Standard_D8s_v5");
    apply(c, "admin", { kind: "assign", name: team, scope: resourceScope(support), role: "Contributor" });
    assert.equal(canAccess(c, "ana", support, true), true);
    assert.equal(pass(), false);
    apply(c, "admin", { kind: "revoke", name: team, scope: resourceScope(support), role: "Contributor" });
    admin("az vm stop -g rg-finanzas -n vm-contable");
    assert.equal(pass(), false);
    admin("az vm start -n vm-contable -g rg-finanzas");
    admin("az vm stop " + cli);
    admin("az vm start " + cli);
    assert.equal(pass(), false);
  });
}

test("las consolas filtran por acceso y solo interpretan la sintaxis admitida", () => {
  const c = initialCloud("capacidad");
  assert.deepEqual(JSON.parse(runCommand(c, "ana", "ps", "Get-AzVM -Status")),
    JSON.parse(runCommand(c, "ana", "cli", "az vm list --show-details")));
  assert.doesNotMatch(runCommand(c, "ana", "cli", "az vm list -d"), /vm-contable/);
  assert.match(runCommand(c, "luis", "ps", "Get-AzVM " + ps + " -Status"), /AuthorizationFailed/);
  assert.throws(() => parse(update + "; otra-orden", "ps"));
  assert.throws(() => parse(update.replace("rg-soporte -VM", "rg-finanzas -VM"), "ps"));
  assert.throws(() => parse("az vm start -n vm-pedidos -n vm-pruebas", "cli"));
  assert.throws(() => parse("Stop-AzVM " + ps + " -Force -Force", "ps"));
  assert.match(runCommand(c, "admin", "ps", update, true), /nuevo intento/);
  assert.doesNotMatch(runCommand(c, "admin", "ps", "ayuda", true), /Stop-AzVM|Update-AzVM/);
});

test("el traslado y un nuevo intento conservan la evidencia y aíslan las máquinas", () => {
  const p = emptyProfile();
  change(p, { type: "lab", value: "capacidad" });
  const id = p.attempts[0].id;
  change(p, { type: "actor", id, value: "ana" });
  change(p, { type: "command", id, value: probe });
  change(p, { type: "actor", id, value: "admin" });
  change(p, { type: "command", id, value: "az vm deallocate " + cli });
  const copy = () => readBackup(JSON.stringify({ format: "academia-azure/1", revision: catalog.version, profile: p }), catalog);
  const restored = copy();
  assert.deepEqual(restored, p);
  change(restored, { type: "lab", value: "capacidad", mode: "nuevo" });
  assert.equal(restored.attempts[0].cloud.fleet!.items[1].power, "deallocated");
  assert.equal(restored.attempts[1].cloud.fleet!.items[1].power, "running");
  assert.equal(restored.attempts[1].cloud.fleet!.items[1].diagnosed, undefined);
  p.attempts[0].cloud.fleet!.items.pop();
  assert.throws(copy);
});
