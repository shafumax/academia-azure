import test from "node:test";
import assert from "node:assert/strict";
import {
  initialCloud,
  apply,
  grade,
  resourceScope,
  support,
  finance,
  team,
  subscription,
} from "../packages/simulation.ts";
import { parse, runCommand } from "../packages/commands.ts";
import { emptyProfile } from "../packages/model.ts";
import { change, expire } from "../packages/learning/learning.ts";
test("la consola de repaso permite consultar con la identidad del intento y conserva la evidencia evaluada", () => {
  const cloud = initialCloud("alta");
  const snapshot = structuredClone(cloud);
  const read = "Get-AzResourceGroup -Name rg-soporte";
  assert.equal(
    JSON.parse(runCommand(cloud, "admin", "ps", read, true)).name,
    "rg-soporte",
  );
  assert.match(
    runCommand(cloud, "ana", "ps", read, true),
    /AuthorizationFailed/,
  );
  assert.match(
    runCommand(cloud, "admin", "cli", "az group list", true),
    /rg-soporte/,
  );
  const help = runCommand(cloud, "admin", "ps", "ayuda", true);
  assert.match(help, /Get-AzResourceGroup/);
  assert.doesNotMatch(help, /New-AzResourceGroup/);
  assert.match(
    runCommand(
      cloud,
      "admin",
      "ps",
      "New-AzResourceGroup -Name rg-demo -Location eastus",
      true,
    ),
    /nuevo intento/,
  );
  assert.deepEqual(cloud, snapshot);
});
test("portal, CLI y PowerShell observan el mismo recurso", () => {
  const c = initialCloud("alta");
  apply(
    c,
    "admin",
    parse("New-AzResourceGroup -Location eastus -Name rg-demo", "ps"),
  );
  const a = apply(c, "admin", parse("az group show --name rg-demo", "cli"));
  assert.deepEqual(
    JSON.parse(a),
    JSON.parse(apply(c, "admin", { kind: "read", target: "rg-demo" })),
  );
  assert.throws(() =>
    apply(c, "ana", {
      kind: "create-resource",
      name: "otro",
      location: "eastus",
    }),
  );
});
test("alta admite equipo-soporte en minúsculas y reutiliza el mismo grupo desde el portal y las terminales", () => {
  const c = initialCloud("alta");
  apply(c, "admin", { kind: "create-group", name: " equipo-soporte " });
  assert.equal(
    apply(c, "admin", { kind: "create-group", name: team }),
    "El grupo ya existe.",
  );
  assert.equal(Object.keys(c.groups).length, 2);
  assert.throws(() =>
    apply(c, "ana", { kind: "member", name: team, member: "ana" }),
  );
  apply(c, "admin", { kind: "member", name: team, member: "ana" });
  assert.equal(
    apply(c, "admin", { kind: "members", name: "EQUIPO-SOPORTE" }),
    "ana",
  );
  assert.ok(grade(c, "alta").every((check) => check.ok));
});
test("alta guiada, acceso mínimo y ámbito excesivo", () => {
  const c = initialCloud("alta");
  assert.ok(!grade(c, "alta").every((x) => x.ok));
  apply(c, "admin", { kind: "create-group", name: team });
  runCommand(c, "admin", "cli", "az ad group member list --group Equipo-Soporte");
  apply(c, "admin", { kind: "member", name: team, member: "ana" });
  assert.ok(!grade(c, "alta").every((x) => x.ok));
  assert.ok(grade(c, "alta", 8).every((x) => x.ok));
  runCommand(c, "admin", "ps", "Get-AzADGroupMember -GroupDisplayName Equipo-Soporte");
  assert.ok(grade(c, "alta").every((x) => x.ok));
  apply(c, "admin", { kind: "assign", name: team, role: "Reader", scope: subscription });
  assert.ok(!grade(c, "alta").every((x) => x.ok));
  apply(c, "admin", { kind: "revoke", name: team, role: "Reader", scope: subscription });
  assert.ok(grade(c, "alta").every((x) => x.ok));
  apply(c, "admin", { kind: "member", name: team, member: "luis" });
  assert.ok(!c.verifiedGroups?.includes(team));
  assert.ok(!grade(c, "alta").every((x) => x.ok));
  const d = initialCloud("delegacion");
  apply(d, "admin", {
    kind: "assign",
    name: team,
    role: "Reader",
    scope: subscription,
  });
  assert.ok(!grade(d, "delegacion").every((x) => x.ok));
  apply(d, "admin", {
    kind: "revoke",
    name: team,
    role: "Reader",
    scope: subscription,
  });
  apply(d, "admin", {
    kind: "assign",
    name: team,
    role: "Contributor",
    scope: resourceScope(support),
  });
  assert.ok(!grade(d, "delegacion").every((x) => x.ok));
  apply(d, "admin", {
    kind: "revoke",
    name: team,
    role: "Contributor",
    scope: resourceScope(support),
  });
  apply(d, "admin", {
    kind: "assign",
    name: team,
    role: "Reader",
    scope: resourceScope(support),
  });
  assert.ok(grade(d, "delegacion").every((x) => x.ok));
});
test("incidente exige diagnóstico y comprobación posterior", () => {
  const c = initialCloud("incidente");
  assert.match(
    apply(c, "ana", { kind: "read", target: support }),
    /AuthorizationFailed/,
  );
  apply(c, "admin", {
    kind: "revoke",
    name: team,
    role: "Reader",
    scope: resourceScope(finance),
  });
  apply(c, "admin", {
    kind: "assign",
    name: team,
    role: "Reader",
    scope: resourceScope(support),
  });
  assert.ok(!grade(c, "incidente").every((x) => x.ok));
  for (const target of [support, finance])
    apply(c, "ana", { kind: "read", target });
  assert.ok(grade(c, "incidente").every((x) => x.ok));
});
test("el vencimiento evalúa el intento aunque se cierre el navegador", () => {
  const p = emptyProfile();
  change(p, { type: "exam", value: "AZ-900", mode: "ensayo" }, 1000);
  const e = p.exams[0];
  assert.equal(e.ids.length, 4);
  change(p, { type: "answer", id: e.id, value: e.ids[0], index: 0 }, 2000);
  assert.equal(expire(p, 1001), false);
  assert.equal(expire(p, 301000), true);
  assert.equal(e.finished, true);
  assert.equal(e.results.length, 4);
});
