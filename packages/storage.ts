import data from "../content/es/almacenamiento.json" with { type: "json" };
import type { Actor, Check, Operation } from "./simulation.ts";

export const storageConfig = data;
export const storageCases = ["almacenamiento", "entrega", "restauracion"] as const;
export type StorageCase = typeof storageCases[number];
export const isStorageCase = (id: string): id is StorageCase => storageCases.some((s) => s === id);
export type Sku = keyof typeof data.redundancy;
export type Sample = keyof typeof data.files;
export const dataRoles = ["Storage Blob Data Reader", "Storage Blob Data Contributor"] as const;
export type DataRole = typeof dataRoles[number];
type Item = { name: Sample; deletedAt?: number; readBy: Actor[]; restored?: boolean; original?: boolean };
type Folder = { name: string; files: Item[] };
export type Storage = {
  scenario: StorageCase;
  minutes: number;
  account?: { name: string; sku: Sku };
  containers: Folder[];
  shares: Folder[];
  grant?: { role: DataRole; container?: string };
  diagnosed?: boolean;
  sas?: {
    container: string; blob: Sample; permissions: "r" | "rw";
    https: boolean; expires: number;
    read: boolean; deniedWrite: boolean; expiredRead: boolean;
  };
};

const day = 1440;
const epoch = Date.parse(data.start);
export const utc = (minutes: number) => new Date(epoch + minutes * 60000).toISOString().slice(0, 16) + "Z";
export const remainingDays = (s: Storage, item: Item) =>
  item.deletedAt === undefined ? 0 : Math.max(0, Math.ceil((item.deletedAt + data.retentionDays * day - s.minutes) / day));
export function storageScope(account: string, container?: string) {
  return "/subscriptions/academia/resourceGroups/" + data.group + "/providers/Microsoft.Storage/storageAccounts/" +
    account + (container ? "/blobServices/default/containers/" + container : "");
}
export function initialStorage(scenario: StorageCase): Storage {
  const s: Storage = { scenario, minutes: 0, containers: [], shares: [] };
  if (scenario !== "almacenamiento") {
    s.account = { name: data.account, sku: "Standard_ZRS" };
    const files: Item[] = (Object.keys(data.files) as Sample[])
      .filter((name) => name.endsWith(".csv")).map((name) => ({ name, readBy: [], original: true }));
    if (scenario === "restauracion") {
      files.find((file) => file.name === data.report)!.deletedAt = -data.elapsedDays * day;
      s.grant = { role: dataRoles[0], container: data.container };
    }
    s.containers.push({ name: data.container, files });
  }
  return s;
}

export function dataAccess(s: Storage, actor: Actor, container: string, write = false) {
  return actor === "admin" || (actor === "ana" && !!s.grant &&
    (!s.grant.container || s.grant.container === container) &&
    (!write || s.grant.role === dataRoles[1]));
}

export const storageActions = {
  "st-create": "Crear cuenta", "st-show": "Consultar cuenta",
  "st-container": "Crear contenedor", "st-share": "Crear recurso compartido",
  "st-upload": "Cargar blob", "st-file-upload": "Cargar archivo",
  "st-read": "Leer blob", "st-file-read": "Leer archivo", "st-list": "Listar blobs",
  "st-delete": "Eliminar blob", "st-restore": "Restaurar blob",
  "st-grant": "Conceder rol de datos", "st-revoke": "Retirar rol de datos",
  "st-sas": "Emitir SAS", "st-probe": "Probar SAS", "st-advance": "Avanzar reloj",
};
const denied = "AuthorizationPermissionMismatch · Faltan permisos de datos para esta operación.";
const adminOnly = "AuthorizationFailed · Usá Administrador para esta tarea del laboratorio.";
const wrongAccount = "ResourceNotFound · Comprobá el nombre de la cuenta y el grupo de recursos.";

function advance(s: Storage, step?: string) {
  if (step !== "60" && step !== "1440" && step !== "10080") return "Intervalo de simulación no admitido.";
  if (s.minutes + Number(step) > 30 * day) return "Fin del calendario del intento.";
  s.minutes += Number(step);
  for (const container of s.containers)
    container.files = container.files.filter((item) => item.deletedAt === undefined || remainingDays(s, item) > 0);
  return "Reloj del intento · " + utc(s.minutes);
}

function probe(s: Storage, op: Operation) {
  const sas = s.sas;
  if (!sas) return "Primero emití una SAS local.";
  if (op.mode !== "leer" && op.mode !== "escribir") return "Elegí leer o escribir.";
  if (s.minutes >= sas.expires) {
    if (op.mode === "leer") sas.expiredRead = true;
    return "HTTP 403 · SAS vencida.";
  }
  const item = s.containers.find((folder) => folder.name === sas.container)?.files.find((f) => f.name === sas.blob);
  if (!item || item.deletedAt !== undefined) return "HTTP 404 · Blob no disponible.";
  if (op.mode === "escribir") {
    if (sas.permissions === "rw") return "Escritura autorizada · La prueba no modifica el archivo.";
    sas.deniedWrite = true;
    return "HTTP 403 · Escritura denegada por la SAS.";
  }
  sas.read = true;
  return "HTTP 200 · " + item.name + "\n" + data.files[item.name];
}

export function operateStorage(s: Storage, actor: Actor, op: Operation, canSeeAccount: boolean): string {
  const { kind, name = "", account, file, target } = op;
  if (kind === "st-probe") return probe(s, op);
  if (kind === "st-advance") return actor === "admin" ? advance(s, op.mode) : adminOnly;
  if (kind === "st-create") {
    if (actor !== "admin") return adminOnly;
    if (s.account) return "Este intento ya tiene una cuenta. Para crear otra, iniciá un nuevo intento.";
    if (target !== data.group || op.location !== data.region || op.accountKind !== "StorageV2")
      return "El entorno admite StorageV2 en rg-soporte y eastus.";
    if (!/^[a-z0-9]{3,24}$/.test(name)) return "Usá entre 3 y 24 letras minúsculas o números.";
    if (!op.sku || !Object.hasOwn(data.redundancy, op.sku)) return "Redundancia no admitida en el aula.";
    s.account = { name, sku: op.sku as Sku };
    return "Cuenta creada · " + name + " · " + op.sku;
  }
  if (!s.account || (account !== undefined && account !== s.account.name) ||
    (target !== undefined && target !== data.group)) return wrongAccount;
  if (kind === "st-show") return canSeeAccount
    ? JSON.stringify({ ...s.account, kind: "StorageV2", location: data.region, resourceGroup: data.group }, null, 2)
    : adminOnly;
  if (kind === "st-grant" || kind === "st-revoke") {
    if (actor !== "admin") return adminOnly;
    if (op.member !== "ana" || !dataRoles.includes(op.role as DataRole)) return "Revisá la identidad y el rol de datos.";
    const container = s.containers.find((f) => storageScope(s.account!.name, f.name) === op.scope)?.name;
    if (!container && op.scope !== storageScope(s.account.name)) return "Ámbito de Storage no válido.";
    if (kind === "st-grant") {
      if (s.grant) return "Ya hay una asignación de datos para Ana. Retirala antes de asignar otra.";
      s.grant = { role: op.role as DataRole, ...(container && { container }) };
    } else {
      if (!s.grant || s.grant.role !== op.role || s.grant.container !== container)
        return "Esa asignación no existe.";
      delete s.grant;
    }
    for (const folder of s.containers) for (const item of folder.files) item.readBy = [];
    return kind === "st-grant" ? "Rol de datos asignado a Ana." : "Rol de datos retirado.";
  }
  const share = kind === "st-share" || kind.startsWith("st-file-");
  const folders = share ? s.shares : s.containers;
  if (share && actor !== "admin") return denied;
  if (kind === "st-share" || kind === "st-container") {
    if (actor !== "admin") return adminOnly;
    if (!/^[a-z0-9][a-z0-9-]{1,61}[a-z0-9]$/.test(name) || name.includes("--"))
      return "Usá de 3 a 63 minúsculas, números y guiones interiores sin repetir guiones.";
    if (folders.some((folder) => folder.name === name)) return "Ese nombre ya existe en el servicio.";
    folders.push({ name, files: [] });
    return (share ? "Recurso compartido creado · " : "Contenedor privado creado · ") + name;
  }
  const read = kind === "st-list" || kind === "st-read";
  if (!share && !dataAccess(s, actor, name, !read)) return denied;
  const folder = folders.find((f) => f.name === name);
  if (!folder) return share ? "ShareNotFound · Revisá el recurso compartido." : "ContainerNotFound · Revisá el contenedor.";
  if (kind === "st-list") {
    const showDeleted = op.mode === "d" || op.mode === "deleted";
    if (showDeleted && name === data.container && folder.files.some((item) => item.name === data.report && item.deletedAt !== undefined))
      s.diagnosed = true;
    return folder.files.filter((item) => showDeleted || item.deletedAt === undefined)
      .map((item) => item.name + (item.deletedAt === undefined ? " · Activo" :
        " · Eliminado · " + remainingDays(s, item) + " días restantes")).join("\n") || "Sin blobs visibles.";
  }
  if (!file || !Object.hasOwn(data.files, file)) return "Usá un archivo del equipo simulado.";
  const item = folder.files.find((f) => f.name === file);
  if (kind === "st-upload" || kind === "st-file-upload") {
    if (item) return "El nombre ya existe. Si se eliminó, recuperá el original.";
    folder.files.push({ name: file as Sample, readBy: [] });
    return "Carga completada · " + name + "/" + file;
  }
  if (!item) return "Archivo no encontrado.";
  if (kind === "st-restore") {
    if (item.deletedAt === undefined) return "El blob ya está activo.";
    if (s.scenario === "restauracion" && file === data.report && name === data.container && !s.diagnosed)
      return "Primero consultá los blobs eliminados y su retención.";
    delete item.deletedAt;
    item.restored = true;
    item.readBy = [];
    return "Blob restaurado · " + file + ". Leé el contenido para verificarlo.";
  }
  if (item.deletedAt !== undefined) return "BlobNotFound · El objeto está eliminado.";
  if (kind === "st-read" || kind === "st-file-read") {
    if (!item.readBy.includes(actor)) item.readBy.push(actor);
    return name + "/" + file + "\n" + data.files[item.name];
  }
  if (kind === "st-delete") {
    if (name === data.container && file === data.report) delete s.diagnosed;
    item.deletedAt = s.minutes;
    item.readBy = [];
    return "Eliminación temporal · " + file + " · " + data.retentionDays + " días.";
  }
  if (kind === "st-sas") {
    if (actor !== "admin") return adminOnly;
    const expires = (Date.parse(op.expiry ?? "") - epoch) / 60000;
    if (!Number.isInteger(expires) || !op.expiry?.endsWith("Z") || expires <= s.minutes || expires > s.minutes + 7 * day)
      return "Elegí un vencimiento UTC futuro dentro de siete días.";
    if (op.mode !== "r" && op.mode !== "rw") return "Los permisos admitidos son r y rw.";
    s.sas = { container: name, blob: item.name, permissions: op.mode, https: op.https === true,
      expires, read: false, deniedWrite: false, expiredRead: false };
    return "SAS local emitida para " + name + "/" + file + " hasta " + utc(expires) + ".";
  }
  throw Error("Operación de almacenamiento fuera del simulador.");
}

export function storageChecks(s: Storage, originalAccess: boolean): Check[] {
  const report = s.containers.find((f) => f.name === data.container)?.files.find((f) => f.name === data.report);
  const guide = s.shares.find((f) => f.name === data.share)?.files.find((f) => f.name === data.guide);
  const safe = { label: "Permisos de administración originales", ok: originalAccess };
  const privateAccess = { label: "Sin SAS adicionales vigentes", ok: !s.sas || s.minutes >= s.sas.expires };
  if (s.scenario === "almacenamiento") return [
    { label: "Cuenta con redundancia zonal dentro de una región", ok: s.account?.sku === "Standard_ZRS" },
    { label: "Informe privado guardado y leído en Blob Storage", ok: !!report?.readBy.includes("admin") && report.deletedAt === undefined },
    { label: "Guía guardada y leída en Azure Files", ok: !!guide?.readBy.includes("admin") },
    { label: "Sin asignaciones de datos adicionales", ok: !s.grant }, privateAccess, safe,
  ];
  const reader = { label: "Ana tiene solo lectura en informes y comprobó el archivo", ok:
    s.grant?.role === dataRoles[0] && s.grant.container === data.container &&
    !!report?.original && report.readBy.includes("ana") && report.deletedAt === undefined };
  const other = { label: "El otro informe sigue activo", ok: s.containers.some((f) => f.name === data.container &&
    f.files.some((item) => item.name === "reserva.csv" && item.original && item.deletedAt === undefined)) };
  if (s.scenario === "restauracion") return [
    { label: "Eliminación y retención investigadas", ok: !!s.diagnosed },
    { label: "Original recuperado dentro de la retención", ok: !!report?.original && !!report.restored && report.deletedAt === undefined },
    reader, other, privateAccess, safe,
  ];
  const sas = s.sas;
  return [
    reader,
    { label: "SAS para un solo informe, de lectura, solo HTTPS y hasta las 11:00 UTC",
      ok: !!sas && sas.blob === data.report && sas.container === data.container && sas.permissions === "r" &&
        sas.https && sas.expires === 60 },
    { label: "Lectura permitida y escritura denegada antes del vencimiento", ok: !!sas?.read && sas.deniedWrite },
    { label: "Lectura denegada con la SAS vencida", ok: !!sas?.expiredRead }, other, safe,
  ];
}
