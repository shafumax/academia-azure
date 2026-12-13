import { initialFleet, operateVm, vmChecks, type Fleet, type VmCase } from "./machines.ts";
import { initialStorage, isStorageCase, operateStorage, storageChecks, storageScope, type Storage, type StorageCase } from "./storage.ts";
export const support = "rg-soporte";
export const finance = "rg-finanzas";
export const team = "Equipo-Soporte";
export const subscription = "/subscriptions/academia";
export const resourceScope = (name: string) =>
  subscription + "/resourceGroups/" + name;
export type Actor = "admin" | "ana" | "luis";
export type Role = "Reader" | "Contributor";
export type Scenario = "alta" | "delegacion" | "incidente" | VmCase | StorageCase;
type Grant = { group: string; role: Role; scope: string };
type Observation = {
  actor: Actor;
  target: string;
  write: boolean;
  allowed: boolean;
  revision: number;
};
export type Cloud = {
  storage?: Storage;
  fleet?: Fleet;
  resources: Record<string, string>;
  groups: Record<string, string[]>;
  verifiedGroups?: string[];
  grants: Grant[];
  revision: number;
  observations: Observation[];
};
export type Operation = {
  account?: string;
  accountKind?: string;
  file?: string;
  sku?: string;
  mode?: string;
  https?: boolean;
  expiry?: string;
  size?: string;
  kind: string;
  name?: string;
  member?: string;
  location?: string;
  role?: string;
  scope?: string;
  target?: string;
  write?: boolean;
};
export const grantKey = (g: Grant) => [g.group, g.role, g.scope].join("|");
export function initialCloud(scenario: Scenario): Cloud {
  const groups: Record<string, string[]> = { "Equipo-Finanzas": ["luis"] };
  const grants: Grant[] = [
    { group: "Equipo-Finanzas", role: "Reader", scope: resourceScope(finance) },
  ];
  if (scenario !== "alta") groups[team] = ["ana"];
  if (scenario === "incidente")
    grants.push({ group: team, role: "Reader", scope: resourceScope(finance) });
  const fleet = scenario === "ahorro" || scenario === "capacidad" ? initialFleet(scenario) : undefined;
  const storage = isStorageCase(scenario) ? initialStorage(scenario) : undefined;
  if (fleet || storage) grants.push({ group: team, role: "Reader", scope: resourceScope(support) });
  return {
    ...(storage && { storage }),
    ...(fleet && { fleet }),
    resources: { [support]: "eastus", [finance]: "eastus" },
    groups,
    grants,
    revision: 0,
    observations: [],
  };
}
export function canAccess(
  c: Cloud,
  actor: Actor,
  target: string,
  write = false,
) {
  return (
    actor === "admin" ||
    c.grants.some(
      (g) =>
        c.groups[g.group]?.includes(actor) &&
        (g.scope === subscription || g.scope === resourceScope(target)) &&
        (!write || g.role === "Contributor"),
    )
  );
}
function validName(value: string) {
  if (
    !/^[a-zA-Z0-9][a-zA-Z0-9-]{0,50}$/.test(value) ||
    value in Object.prototype
  )
    throw Error("Nombre no válido. Usá letras, números y guiones.");
  return value;
}
export function findGroup(c: Cloud, input: string): string | undefined {
  const name = input.trim();
  if (Object.hasOwn(c.groups, name)) return name;
  return Object.keys(c.groups).find(
    (key) => key.toLowerCase() === name.toLowerCase(),
  );
}
export function apply(c: Cloud, actor: Actor, op: Operation): string {
  if ((op.kind === "assign" || op.kind === "revoke") && op.scope?.includes("/providers/Microsoft.Storage/"))
    op = { ...op, kind: op.kind === "assign" ? "st-grant" : "st-revoke", member: op.name };
  if (op.kind.startsWith("st-")) {
    if (!c.storage) return "Abrí un laboratorio de almacenamiento para usar esta operación.";
    return operateStorage(c.storage, actor, op, canAccess(c, actor, support));
  }
  if (op.kind.startsWith("vm-")) {
    if (!c.fleet) return "Abrí un laboratorio de máquinas virtuales para usar esta operación.";
    return operateVm(c.fleet, actor, op, (group, write) => canAccess(c, actor, group, write));
  }
  const name = op.name ?? "";
  const group = findGroup(c, name);
  if (op.kind === "groups")
    return Object.keys(c.groups).join(", ") || "Directorio vacío.";
  if (op.kind === "members") {
    if (group === undefined) throw Error("El grupo indicado no existe.");
    c.verifiedGroups ??= [];
    if (!c.verifiedGroups.includes(group)) c.verifiedGroups.push(group);
    return c.groups[group].join(", ") || "Sin miembros.";
  }
  if (op.kind === "resources")
    return JSON.stringify(
      Object.entries(c.resources)
        .filter(([n]) => canAccess(c, actor, n))
        .map(([name, location]) => ({
          name,
          location,
          id: resourceScope(name),
        })),
      null,
      2,
    );
  if (op.kind === "read" || op.kind === "probe") {
    const target = op.target ?? "";
    if (!Object.hasOwn(c.resources, target))
      throw Error("No existe ese grupo de recursos.");
    const write = op.kind === "probe" && op.write === true;
    const allowed = canAccess(c, actor, target, write);
    c.observations.push({
      actor,
      target,
      write,
      allowed,
      revision: c.revision,
    });
    return allowed
      ? write
        ? "Escritura permitida."
        : JSON.stringify(
            {
              name: target,
              location: c.resources[target],
              id: resourceScope(target),
            },
            null,
            2,
          )
      : "AuthorizationFailed · Acceso denegado para " +
          actor +
          " en " +
          target +
          ".";
  }
  if (actor !== "admin")
    throw Error(
      "Esta operación del laboratorio requiere el perfil administrador.",
    );
  if (op.kind === "grants") {
    const { grant, account } = c.storage ?? {};
    const extra = grant && account ? [{ user: "ana", role: grant.role, scope: storageScope(account.name, grant.container) }] : [];
    return JSON.stringify([...c.grants, ...extra], null, 2);
  }
  if (op.kind === "create-group") {
    const displayName = validName(name.trim());
    if (group !== undefined) return "El grupo ya existe.";
    c.groups[displayName] = [];
  } else if (op.kind === "member") {
    if (group === undefined || !["ana", "luis"].includes(op.member ?? ""))
      throw Error("Elegí un grupo existente y un usuario del directorio.");
    if (c.groups[group].includes(op.member!))
      return "El usuario ya pertenece al grupo.";
    c.groups[group].push(op.member!);
    c.verifiedGroups = c.verifiedGroups?.filter((name) => name !== group);
  } else if (op.kind === "create-resource") {
    const target = validName(name),
      location = op.location ?? "";
    if (!["eastus", "westeurope"].includes(location))
      throw Error("Regiones disponibles: eastus y westeurope.");
    if (Object.hasOwn(c.resources, target)) {
      if (c.resources[target] !== location)
        throw Error("Un grupo existente conserva su región.");
      return "El grupo de recursos ya existe.";
    }
    c.resources[target] = location;
  } else if (op.kind === "assign" || op.kind === "revoke") {
    if (
      group === undefined ||
      !["Reader", "Contributor"].includes(op.role ?? "") ||
      ![subscription, ...Object.keys(c.resources).map(resourceScope)].includes(
        op.scope ?? "",
      )
    )
      throw Error("Revisá grupo, rol y ámbito de la asignación.");
    const item: Grant = {
      group,
      role: op.role as Role,
      scope: op.scope!,
    };
    const i = c.grants.findIndex((g) => grantKey(g) === grantKey(item));
    if (op.kind === "assign" && i >= 0) return "La asignación ya existe.";
    if (op.kind === "revoke" && i < 0)
      return "La asignación ya estaba ausente.";
    if (op.kind === "assign") c.grants.push(item);
    else c.grants.splice(i, 1);
  } else throw Error("Operación fuera del simulador.");
  if (op.kind === "assign" || op.kind === "revoke" || op.kind === "member")
    c.fleet?.items.forEach((vm) => { delete vm.verified; });
  c.revision++;
  return "Cambio guardado.";
}
export type Check = { label: string; ok: boolean };
export function grade(c: Cloud, s: Scenario, revision = 9): Check[] {
  if (s === "ahorro" || s === "capacidad" || isStorageCase(s)) {
    const original = initialCloud(s);
    const same = c.grants.length === original.grants.length &&
      original.grants.every((g) => c.grants.some((item) => grantKey(item) === grantKey(g)) &&
        c.groups[g.group]?.length === 1 && c.groups[g.group][0] === original.groups[g.group][0]);
    if (isStorageCase(s) && c.storage?.scenario === s) return storageChecks(c.storage, same);
    if (c.fleet?.scenario !== s) throw Error("Falta el inventario del escenario.");
    return vmChecks(c.fleet, same);
  }
  const supportGroups = Object.keys(c.groups).filter(
    (name) => name.toLowerCase() === team.toLowerCase(),
  );
  const correctMembers = supportGroups.filter(
    (name) => c.groups[name].length === 1 && c.groups[name][0] === "ana",
  );
  const checks: Check[] = [
    {
      label: "El grupo Equipo-Soporte existe",
      ok: supportGroups.length > 0,
    },
    {
      label: "Ana es su única integrante",
      ok: correctMembers.length > 0,
    },
  ];
  if (s === "alta") {
    if (revision >= 9) {
      checks.push({
        label: "Miembros de Equipo-Soporte consultados después del último cambio",
        ok: correctMembers.some((name) => c.verifiedGroups?.includes(name)),
      }, {
        label: "El alta del grupo conserva a Ana sin permisos sobre recursos",
        ok: Object.keys(c.resources).every((name) => !canAccess(c, "ana", name)),
      });
    }
    return checks;
  }
  checks.push(
    {
      label: "El grupo recibe Reader en rg-soporte",
      ok: c.grants.some(
        (g) =>
          supportGroups.includes(g.group) &&
          g.role === "Reader" &&
          g.scope === resourceScope(support),
      ),
    },
    {
      label: "Ana puede leer Soporte y carece de escritura",
      ok: canAccess(c, "ana", support) && !canAccess(c, "ana", support, true),
    },
    {
      label: "Finanzas sigue protegido y Luis conserva su acceso original",
      ok:
        !canAccess(c, "ana", finance) &&
        canAccess(c, "luis", finance) &&
        !canAccess(c, "luis", finance, true) &&
        !canAccess(c, "luis", support),
    },
  );
  if (s === "incidente") {
    const seen = (target: string, allowed: boolean, revision: number) =>
      c.observations.some(
        (o) =>
          o.actor === "ana" &&
          o.target === target &&
          !o.write &&
          o.allowed === allowed &&
          o.revision === revision,
      );
    checks.push(
      {
        label: "Diagnóstico inicial de Soporte con la identidad de Ana",
        ok: seen(support, false, 0),
      },
      {
        label: "Prueba posterior en Soporte y Finanzas como Ana",
        ok: seen(support, true, c.revision) && seen(finance, false, c.revision),
      },
    );
  }
  return checks;
}
