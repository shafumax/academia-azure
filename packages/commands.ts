import type { Actor, Cloud, Operation } from "./simulation.ts";
import { apply, resourceScope } from "./simulation.ts";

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
const queries = new Set(["resources", "read", "grants", "groups", "members"]);
export function examples(shell: Shell, review = false) {
  return table
    .filter(
      (x) =>
        (shell === "cli") === x.cmd.startsWith("az ") &&
        (!review || queries.has(x.kind)),
    )
    .map((x) => (x.cmd + " " + x.example).trim());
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
    return examples(shell, review).join("\n");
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
    if (args.length !== flags.length * 2) continue;
    const values: Record<string, string> = {};
    for (let i = 0; i < args.length; i += 2) {
      const key = flags.find(([f]) => norm(f) === norm(args[i]))?.[1];
      if (key && args[i + 1] && !args[i + 1].startsWith("-"))
        values[key] = args[i + 1];
    }
    if (Object.keys(values).length === flags.length)
      return { kind: spec.kind, ...values };
  }
  throw Error(
    "Comando o parámetros no admitidos. Escribí ayuda para ver la sintaxis disponible.",
  );
}
