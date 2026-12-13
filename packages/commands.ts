import type { Actor, Cloud, Operation } from "./simulation.ts";
import { apply, resourceScope } from "./simulation.ts";
import { registerStorage, storageHelp, storageOperation } from "./storage-commands.ts";
import { storageConfig, type Storage } from "./storage.ts";

type Spec = {
  cmd: string;
  flags: Record<string, string>;
  kind: string;
  example: string;
};
const table: Spec[] = [];
function register(
  cmd: string,
  flags: Record<string, string>,
  kind: string,
  example = "",
) {
  table.push({ cmd, flags, kind, example });
}
register("az group list", {}, "resources");
register("az group show", { "--name": "target" }, "read", "--name rg-soporte");
register(
  "az group create",
  { "--name": "name", "--location": "location" },
  "create-resource",
  "--name rg-demo --location eastus",
);
register("az ad group list", {}, "groups");
register(
  "az ad group create",
  { "--display-name": "name", "--mail-nickname": "alias" },
  "create-group",
  "--display-name Equipo-Soporte --mail-nickname soporte",
);
register(
  "az ad group member add",
  { "--group": "name", "--member-id": "member" },
  "member",
  "--group Equipo-Soporte --member-id ana",
);
register(
  "az ad group member list",
  { "--group": "name" },
  "members",
  "--group Equipo-Soporte",
);
register("az role assignment list", {}, "grants");
const scope = resourceScope("rg-soporte");
for (const [verb, kind] of [
  ["create", "assign"],
  ["delete", "revoke"],
])
  register(
    "az role assignment " + verb,
    { "--assignee": "name", "--role": "role", "--scope": "scope" },
    kind,
    "--assignee Equipo-Soporte --role Reader --scope " + scope,
  );
register("Get-AzResourceGroup", {}, "resources");
register("Get-AzADGroupMember", { "-GroupDisplayName": "name" }, "members", "-GroupDisplayName Equipo-Soporte");
register(
  "Get-AzResourceGroup",
  { "-Name": "target" },
  "read",
  "-Name rg-soporte",
);
register(
  "New-AzResourceGroup",
  { "-Name": "name", "-Location": "location" },
  "create-resource",
  "-Name rg-demo -Location eastus",
);
register("Get-AzRoleAssignment", {}, "grants");
for (const [verb, kind] of [
  ["New", "assign"],
  ["Remove", "revoke"],
])
  register(
    verb + "-AzRoleAssignment",
    { "-ObjectId": "name", "-RoleDefinitionName": "role", "-Scope": "scope" },
    kind,
    "-ObjectId Equipo-Soporte -RoleDefinitionName Reader -Scope " + scope,
  );
export type Shell = "cli" | "ps";
const queries = new Set(["resources", "read", "grants", "groups", "members", "vm-list", "vm-show", "vm-test",
  "st-show", "st-list", "st-read", "st-file-read", "st-probe"]);
registerStorage(register);
const cliTarget = { "--resource-group": "target", "--name": "name" };
const psTarget = { "-ResourceGroupName": "target", "-Name": "name" };
const cliVm = "-g rg-soporte -n vm-pruebas";
const psVm = "-ResourceGroupName rg-soporte -Name vm-pruebas";
register("az vm list", { "--show-details": "switch" }, "vm-list", "-d");
register("az vm show", { ...cliTarget, "--show-details": "switch" }, "vm-show", cliVm + " -d");
for (const verb of ["start", "stop", "deallocate"])
  register("az vm " + verb, cliTarget, "vm-" + verb, cliVm);
register("az vm resize", { ...cliTarget, "--size": "size" }, "vm-resize", cliVm + " --size Standard_D4s_v5");
register("Get-AzVM", { "-Status": "switch" }, "vm-list", "-Status");
register("Get-AzVM", { ...psTarget, "-Status": "switch" }, "vm-show", psVm + " -Status");
register("Start-AzVM", psTarget, "vm-start", psVm);
register("Stop-AzVM", { ...psTarget, "-Force": "switch" }, "vm-deallocate", psVm + " -Force");
register("Stop-AzVM", { ...psTarget, "-Force": "switch", "-StayProvisioned": "switch" }, "vm-stop", psVm + " -StayProvisioned -Force");

export function examples(shell: Shell, review = false, vm?: string, storage?: Storage) {
  const lines = table
    .filter(
      (x) =>
        (shell === "cli") === x.cmd.startsWith("az ") &&
        (vm || !x.kind.startsWith("vm-")) &&
        (storage || !x.kind.startsWith("st-")) &&
        (!review || queries.has(x.kind)),
    )
    .map((x) => (x.cmd + " " + x.example).trim().replace("vm-pruebas", vm ?? "vm-pruebas"));
  if (storage) {
    return [...storageHelp(storage, shell === "cli", review),
      ...lines.map((line) => line.replace(storageConfig.account, storage.account?.name ?? storageConfig.account))];
  }
  if (vm) {
    lines.unshift("Prueba local del aula: probar " + vm);
    if (shell === "ps" && !review)
      lines.push('$vm = Get-AzVM -ResourceGroupName rg-soporte -Name ' + vm +
        '; $vm.HardwareProfile.VmSize = "Standard_D4s_v5"; Update-AzVM -ResourceGroupName rg-soporte -VM $vm');
  }
  return lines;
}
export function runCommand(
  cloud: Cloud,
  actor: Actor,
  shell: Shell,
  input: string,
  review = false,
): string {
  const command = input.trim();
  if (["ayuda", "help"].includes(command.toLowerCase()))
    return examples(shell, review, cloud.fleet && (cloud.fleet.scenario === "ahorro" ? "vm-pruebas" : "vm-pedidos"), cloud.storage).join("\n");
  try {
    const operation = parse(command, shell);
    if (review && !queries.has(operation.kind))
      return "Para modificar recursos, abrí un nuevo intento.";
    // Las lecturas del motor pueden registrar evidencia en la nube del intento.
    return apply(review ? structuredClone(cloud) : cloud, actor, operation);
  } catch (error) {
    return (error as Error).message;
  }
}
export function parse(input: string, shell: Shell): Operation {
  if (input.length > 1000)
    throw Error("El comando supera el límite del simulador.");
  const probe = /^probar ([a-z0-9-]+)$/i.exec(input.trim());
  const sas = /^probar-sas (leer|escribir)$/.exec(input.trim());
  if (sas) return { kind: "st-probe", mode: sas[1] };
  const clock = /^avanzar (60|1440|10080)$/.exec(input.trim());
  if (clock) return { kind: "st-advance", mode: clock[1] };
  const restore = /^restaurar ([a-z0-9-]+) ([a-z0-9.]+)$/.exec(input.trim());
  if (restore) return { kind: "st-restore", name: restore[1], file: restore[2] };
  if (probe) return { kind: "vm-test", name: probe[1], target: "rg-soporte" };
  if (shell === "ps") {
    // Una sola expresión admitida como datos. Nunca se evalúa PowerShell.
    const resize = /^\$vm\s*=\s*Get-AzVM\s+-ResourceGroupName\s+([\w-]+)\s+-Name\s+([\w-]+)\s*;\s*\$vm\.HardwareProfile\.VmSize\s*=\s*(["'])([\w-]+)\3\s*;\s*Update-AzVM\s+-ResourceGroupName\s+\1\s+-VM\s+\$vm$/i.exec(input.trim());
    if (resize) return { kind: "vm-resize", target: resize[1], name: resize[2], size: resize[4] };
  }
  const words =
    input
      .trim()
      .match(/"[^"]*"|'[^']*'|[^\s]+/g)
      ?.map((x) => x.replace(/^(['"])(.*)\1$/, "$2")) ?? [];
  const norm = (s: string) => (shell === "ps" ? s.toLowerCase() : s);
  for (const spec of table) {
    if ((shell === "cli") !== spec.cmd.startsWith("az ")) continue;
    const cmd = spec.cmd.split(" ");
    if (
      !cmd.every((v, i) => words[i] !== undefined && norm(words[i]) === norm(v))
    )
      continue;
    const args = words.slice(cmd.length),
      flags = Object.entries(spec.flags);
    if (args.length !== flags.reduce((n, [, key]) => n + (key === "switch" ? 1 : 2), 0)) continue;
    const values: Record<string, string> = {};
    const remaining = new Map(flags.map(([flag, key]) => [norm(flag), key]));
    const aliases = new Map([["-g", "--resource-group"], ["-n", "--name"], ["-d", "--show-details"]]);
    for (let i = 0; i < args.length; i++) {
      const flag = norm(spec.cmd.startsWith("az vm ") ? aliases.get(args[i]) ?? args[i] : args[i]);
      const key = remaining.get(flag);
      if (!key) break;
      if (key !== "switch") {
        if (!args[i + 1] || args[i + 1].startsWith("-")) break;
        values[key] = args[++i];
      }
      remaining.delete(flag);
    }
    if (remaining.size === 0)
      return spec.kind.startsWith("st-") ? storageOperation(spec.kind, spec.flags, values) : { kind: spec.kind, ...values };
  }
  throw Error(
    "Comando o parámetros no admitidos. Escribí ayuda para ver la sintaxis disponible.",
  );
}
