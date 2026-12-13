import config from "../content/es/maquinas.json" with { type: "json" };
import type { Actor, Check, Operation } from "./simulation.ts";

export const sizes = config.sizes;
export type Size = keyof typeof sizes;
export type Power = "running" | "stopped" | "deallocated";
export type VmCase = "ahorro" | "capacidad";
export type Machine = {
  name: string;
  group: string;
  size: Size;
  power: Power;
  disk: number;
  changes: number;
  diagnosed?: boolean;
  verified?: number;
};
export type Fleet = { scenario: VmCase; items: Machine[] };
export const powerLabels: Record<Power, string> = {
  running: "En ejecución",
  stopped: "Detenida · asignada",
  deallocated: "Desasignada",
};
export const vmActions = {
  "vm-list": "Listar VM",
  "vm-show": "Consultar estado",
  "vm-test": "Probar servicio",
  "vm-start": "Iniciar",
  "vm-stop": "Apagar SO",
  "vm-deallocate": "Desasignar",
  "vm-resize": "Cambiar tamaño",
};
export function initialFleet(scenario: VmCase): Fleet {
  return {
    scenario,
    items: config.inventory.map((vm) => ({
      ...vm, size: vm.size as Size, power: vm.power as Power, changes: 0,
    })),
  };
}

function summary(vm: Machine) {
  return {
    name: vm.name, resourceGroup: vm.group, powerState: "PowerState/" + vm.power,
    vmSize: vm.size, vCPU: sizes[vm.size].cpu, memoriaGiB: sizes[vm.size].ram,
    computoFacturable: vm.power !== "deallocated", discoGiB: vm.disk,
  };
}

function healthy(vm: Machine, scenario: VmCase) {
  return vm.power === "running" &&
    (scenario !== "capacidad" || vm.name !== config.capacidad.target ||
      sizes[vm.size].ram >= config.capacidad.minRam);
}

export function operateVm(
  fleet: Fleet, actor: Actor, op: Operation,
  access: (group: string, write?: boolean) => boolean,
): string {
  if (op.kind === "vm-list") {
    return JSON.stringify(fleet.items.filter((vm) => access(vm.group)).map(summary), null, 2);
  }
  const vm = fleet.items.find((item) =>
    item.name === op.name?.toLowerCase() && item.group === op.target?.toLowerCase());
  if (!vm) return "ResourceNotFound · Revisá el grupo y el nombre de la VM.";
  const read = op.kind === "vm-show" || op.kind === "vm-test";
  if (!access(vm.group, !read))
    return "AuthorizationFailed · La identidad activa carece del permiso requerido en " + vm.group + ".";
  const goal = config[fleet.scenario];
  if (read) {
    const ok = healthy(vm, fleet.scenario);
    const evidence = fleet.scenario === "ahorro" ? op.kind === "vm-show" : op.kind === "vm-test";
    if (vm.name === goal.target && actor === goal.actor && evidence) {
      if (vm.changes === 0) vm.diagnosed = true;
      if (fleet.scenario === "ahorro" ? vm.power === "deallocated" : ok)
        vm.verified = vm.changes;
    }
    if (op.kind === "vm-show") return JSON.stringify(summary(vm), null, 2);
    if (vm.power !== "running") return "Sin respuesta · La VM no está en ejecución.";
    return ok ? "HTTP 200 · El servicio responde." :
      "HTTP 503 · Memoria insuficiente. Disponible en la VM: " + sizes[vm.size].ram + " GiB.";
  }
  if (vm.name === goal.target && !vm.diagnosed)
    return fleet.scenario === "ahorro"
      ? "Primero consultá el estado como Administrador para registrar el cargo inicial."
      : "Antes del mantenimiento, probá el servicio como Ana para registrar el fallo.";
  switch (op.kind) {
    case "vm-resize":
      if (!op.size || !Object.hasOwn(sizes, op.size)) return "InvalidParameter · Tamaño fuera del catálogo local.";
      if (vm.size === op.size) return "La VM ya usa ese tamaño.";
      if (vm.power !== "deallocated")
        return "El tamaño solicitado está fuera del clúster de este ejercicio. Desasigná la VM antes del cambio.";
      vm.size = op.size as Size;
      break;
    case "vm-deallocate":
      if (vm.power === "deallocated") return "La VM ya está desasignada.";
      vm.power = "deallocated";
      break;
    case "vm-stop":
      if (vm.power !== "running") return "La VM ya está apagada. Se mantiene su asignación actual.";
      vm.power = "stopped";
      break;
    case "vm-start":
      if (vm.power === "running") return "La VM ya está en ejecución.";
      vm.power = "running";
      break;
    default: throw Error("Operación de VM no admitida.");
  }
  vm.changes++;
  delete vm.verified;
  return vm.name + " · " + powerLabels[vm.power] + " · " + vm.size +
    (vm.power === "deallocated" ? " · Disco conservado." : " · Cómputo facturable.");
}

export function vmChecks(fleet: Fleet, originalAccess: boolean): Check[] {
  const scenario = fleet.scenario;
  const vm = fleet.items.find((item) => item.name === config[scenario].target)!;
  const cost = scenario === "ahorro";
  const { ram, cpu } = sizes[vm.size];
  const initial = config.inventory.find((item) => item.name === vm.name)!;
  return [
    { label: cost ? "Estado inicial consultado" : "Fallo reproducido como Ana", ok: !!vm.diagnosed },
    { label: cost ? "VM desasignada con tamaño y disco originales" : "Servicio activo con memoria suficiente y sin exceder las vCPU",
      ok: cost ? vm.power === "deallocated" && vm.size === initial.size && vm.disk === initial.disk :
        healthy(vm, scenario) && ram >= config.capacidad.minRam && cpu <= config.capacidad.maxCpu },
    { label: cost ? "Estado final consultado tras desasignar" : "Respuesta HTTP 200 comprobada por Ana tras el último cambio",
      ok: vm.changes > 0 && vm.verified === vm.changes },
    { label: "Otras VM con su estado y tamaño originales", ok: config.inventory.every((other) =>
      other.name === vm.name || fleet.items.some((v) => v.name === other.name &&
        v.power === other.power && v.size === other.size && v.disk === other.disk)) },
    { label: "Permisos originales de Soporte y Finanzas conservados", ok: originalAccess },
  ];
}
