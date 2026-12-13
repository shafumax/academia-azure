import React, { useState } from "react";
import { Clock3, Database, FileText, FolderOpen, KeyRound, ShieldCheck, Upload } from "lucide-react";
import type { Attempt, Profile } from "../../packages/model";
import { canAccess, type Operation } from "../../packages/simulation";
import { dataAccess, dataRoles, remainingDays, storageConfig as cfg, storageScope, utc } from "../../packages/storage";

const views = [
  ["Contenedores", Database], ["Azure Files", FolderOpen], ["Permisos", ShieldCheck], ["SAS", KeyRound],
] as const;
type Props = { t: Attempt; operate: (op: Operation) => Promise<Profile | undefined> };

export function StoragePortal({ t, operate }: Props) {
  const [view, setView] = useState<string>("Contenedores");
  const [busy, setBusy] = useState(false);
  const [account, setAccount] = useState("");
  const [sku, setSku] = useState("Standard_LRS");
  const [folderName, setFolderName] = useState("");
  const [selected, setSelected] = useState("");
  const [sample, setSample] = useState(cfg.report);
  const [deleted, setDeleted] = useState(false);
  const [role, setRole] = useState("");
  const [broad, setBroad] = useState(false);
  const [permission, setPermission] = useState("");
  const [duration, setDuration] = useState("");
  const [protocol, setProtocol] = useState("");
  const s = t.cloud.storage!;
  const admin = t.actor === "admin";
  const locked = busy || t.done;
  const share = view === "Azure Files";
  const folders = share ? s.shares : s.containers;
  const folder = folders.find((f) => f.name === selected) ?? folders[0];
  const name = folder?.name;
  const readable = share ? admin : dataAccess(s, t.actor, name);
  const writable = share ? admin : dataAccess(s, t.actor, name, true);
  const items = readable ? folder?.files.filter((f) => f.deletedAt === undefined || deleted) ?? [] : [];
  const last = t.history.at(-1);
  const { grant, sas } = s;
  async function run(op: Operation) {
    if (locked) return;
    setBusy(true);
    try { return await operate(op); } finally { setBusy(false); }
  }
  const advance = (step: string, label: string) => (
    <button disabled={locked || !admin} onClick={() => run({ kind: "st-advance", mode: step })}>
      <Clock3 size={15} />{label}
    </button>
  );
  if (!canAccess(t.cloud, t.actor, cfg.group))
    return <p role="status">Esta identidad carece de acceso de administración a {cfg.group}. Cambiá la identidad activa.</p>;
  return (
    <section className="vm-pane storage-pane" aria-label="Cuenta de almacenamiento">
      <header><Database size={20} /><h2>{s.account?.name ?? "Crear cuenta de almacenamiento"}</h2>
        {s.account && <span className="vm-count">{s.account.sku}</span>}</header>
      <p>StorageV2 · {cfg.group} · {cfg.region}</p>
      {!s.account ? (
        <form onSubmit={(e) => {
          e.preventDefault();
          run({ kind: "st-create", name: account.trim(), sku, location: cfg.region, target: cfg.group, accountKind: "StorageV2" });
        }}>
          <label>Nombre de la cuenta
            <input value={account} disabled={locked || !admin} placeholder={cfg.account} maxLength={24}
              onChange={(e) => setAccount(e.target.value)} required />
          </label>
          <small>Usá de 3 a 24 minúsculas o números. El nombre se reserva solo en este intento.</small>
          <label>Redundancia
            <select value={sku} disabled={locked || !admin} onChange={(e) => setSku(e.target.value)}>
              {Object.entries(cfg.redundancy).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
            </select>
          </label>
          <small>Para cambiar la redundancia después de crear la cuenta, empezá un nuevo intento.</small>
          <button className="primary" disabled={locked || !admin || !account.trim()}>Crear cuenta</button>
        </form>
      ) : <>
        <div className="st-clock"><Clock3 size={16} />Reloj simulado · {utc(s.minutes).replace("T", " ").replace("Z", " UTC")}</div>
        {s.scenario === "almacenamiento" && s.account.sku !== "Standard_ZRS" &&
          <small>Esta redundancia no cumple el requisito de zonas y región. Usá Nuevo intento para elegir otra.</small>}
        {s.scenario === "entrega" && s.minutes >= 60 &&
          !(sas?.read && sas.deniedWrite && sas.expires === 60 && sas.https && sas.blob === cfg.report && sas.container === cfg.container) &&
          <small>Pasó el plazo de entrega sin completar las pruebas previas. Usá Nuevo intento para volver a las 10:00.</small>}
        {s.scenario === "restauracion" && !s.containers.find((f) => f.name === cfg.container)?.files.some((item) => item.name === cfg.report && item.original) &&
          <small>Se agotó la retención del original. Usá Nuevo intento para volver al inicio del incidente.</small>}
        <div className="actions st-views" role="group" aria-label="Servicios de almacenamiento">
          {views.map(([label, Icon]) => <button key={label} aria-pressed={label === view} onClick={() => {
            setView(label); setFolderName(""); setDeleted(false);
            if (share !== (label === "Azure Files")) setSelected("");
            setSample(label === "Azure Files" ? cfg.guide : cfg.report);
          }}><Icon size={15} />{label}</button>)}
        </div>
        {(share || view === "Contenedores") && <>
          <p>{share ? "Azure Files comparte archivos en una ruta de red." : "Blob Storage guarda objetos en contenedores privados."}</p>
          {admin && !t.done && <form className="st-create" onSubmit={async (e) => {
            e.preventDefault();
            const next = folderName.trim();
            const updated = await run({ kind: share ? "st-share" : "st-container", name: next });
            const state = updated?.attempts.find((a) => a.id === t.id)?.cloud.storage;
            if (state && (share ? state.shares : state.containers).some((f) => f.name === next)) {
              setSelected(next); setFolderName(""); setDeleted(false);
            }
          }}>
            <label>{share ? "Nombre del recurso compartido" : "Nombre del contenedor"}
              <input value={folderName} required maxLength={63} placeholder={share ? cfg.share : cfg.container}
                onChange={(e) => setFolderName(e.target.value)} /></label>
            <button disabled={locked || !folderName.trim()}>{share ? "Crear recurso compartido" : "Crear contenedor"}</button>
          </form>}
        </>}
        {folder ? <label>{share ? "Recurso compartido" : "Contenedor"}
          <select value={name} onChange={(e) => { setSelected(e.target.value); setDeleted(false); }}>
            {folders.map((f) => <option key={f.name}>{f.name}</option>)}
          </select>
        </label> : <small>{share ? "Todavía no hay recursos compartidos." : "Creá un contenedor para empezar."}</small>}
        {folder && (share || view === "Contenedores") && <>
          <div className="st-path">{share ? "\\\\" + s.account.name + ".file.core.windows.net\\" + name :
            "https://" + s.account.name + ".blob.core.windows.net/" + name}</div>
          {writable && !t.done && <div className="st-create">
            <label>Archivo del equipo simulado
              <select value={sample} onChange={(e) => setSample(e.target.value)}>
                {Object.keys(cfg.files).map((file) => <option key={file}>{file}</option>)}
              </select>
            </label>
            <button className="primary" disabled={locked}
              onClick={() => run({ kind: share ? "st-file-upload" : "st-upload", name, file: sample })}>
              <Upload size={15} />{share ? "Cargar archivo" : "Cargar blob"}</button>
          </div>}
          {!readable ? <p className="vm-billing">Ver la cuenta no concede lectura de datos. Revisá los permisos de esta identidad.</p> : <>
            {!share && <button disabled={locked} aria-pressed={deleted} onClick={async () => {
              if (await run({ kind: "st-list", name, mode: deleted ? undefined : "d" })) setDeleted(!deleted);
            }}>{deleted ? "Ocultar eliminados" : "Incluir eliminados"}</button>}
            {!items.length && <small>Sin archivos visibles.</small>}
            {items.map((item) => <div className="st-item" key={item.name}>
              <FileText size={18} /><span><b>{item.name}</b><small>{item.deletedAt !== undefined
                ? "Eliminado · " + remainingDays(s, item) + " días restantes" : item.restored ? "Restaurado" : "Activo"}</small></span>
              {item.deletedAt === undefined ? <>
                <button disabled={locked} onClick={() => run({ kind: share ? "st-file-read" : "st-read", name, file: item.name })}>
                  Leer {item.name}</button>
                {!share && writable && <button disabled={locked} onClick={() => run({ kind: "st-delete", name, file: item.name })}>
                  Eliminar {item.name}</button>}
              </> : writable && <button disabled={locked} onClick={() => run({ kind: "st-restore", name, file: item.name })}>
                Restaurar {item.name}</button>}
            </div>)}
            {!share && admin && s.scenario === "restauracion" && !t.done && <>
              <small>El reloj solo avanza. Al terminar la retención se pierde el original.</small>
              {advance("1440", "Avanzar 1 día")}
            </>}
          </>}
        </>}
        {view === "Permisos" && <>
          <h3>Acceso de Ana a los blobs</h3>
          <p>Reader permite consultar la cuenta. Para abrir un blob, Ana necesita un rol de datos.</p>
          {grant ? <>
            <p className="vm-billing">{grant.role} · {grant.container ?? "Toda la cuenta"}</p>
            <button disabled={locked || !admin} onClick={() => run({ kind: "st-revoke", member: "ana", role: grant.role,
              scope: storageScope(s.account!.name, grant.container) })}>Retirar rol</button>
          </> : folder && <fieldset disabled={locked || !admin}>
            <label>Rol de datos<select value={role} onChange={(e) => setRole(e.target.value)}>
              <option value="">Elegí un rol</option>
              {dataRoles.map((r) => <option key={r}>{r}</option>)}
            </select></label>
            <label>Ámbito de datos<select value={broad ? "account" : "container"} onChange={(e) => setBroad(e.target.value === "account")}>
              <option value="container">Contenedor {name}</option><option value="account">Toda la cuenta</option>
            </select></label>
            <button disabled={!role} className="primary" onClick={() => run({ kind: "st-grant", member: "ana", role,
              scope: storageScope(s.account!.name, broad ? undefined : name) })}>Asignar rol a Ana</button>
          </fieldset>}
        </>}
        {view === "SAS" && <>
          <h3>Firma de acceso compartido</h3>
          <p>Delegá acceso temporal a un solo blob. Cada emisión reemplaza la SAS de prueba en este intento.</p>
          {admin && folder && !t.done && <fieldset disabled={locked}>
            <label>Blob del proveedor<select value={sample} onChange={(e) => setSample(e.target.value)}>
              {Object.keys(cfg.files).map((file) => <option key={file}>{file}</option>)}
            </select></label>
            <div className="st-fields">
              <label>Permiso<select value={permission} onChange={(e) => setPermission(e.target.value)}>
                <option value="">Elegí el permiso</option>
                <option value="r">Lectura</option><option value="rw">Lectura y escritura</option>
              </select></label>
              <label>Protocolo<select value={protocol} onChange={(e) => setProtocol(e.target.value)}>
                <option value="">Elegí el protocolo</option>
                <option value="https">Solo HTTPS</option><option value="both">HTTP y HTTPS</option>
              </select></label>
              <label>Vencimiento<select value={duration} onChange={(e) => setDuration(e.target.value)}>
                <option value="">Elegí la hora</option>
                {["60", "120"].map((step) => <option key={step} value={step}>{utc(s.minutes + Number(step)).slice(11,16)} UTC</option>)}
              </select></label>
            </div>
            <button disabled={!permission || !duration || !protocol} className="primary" onClick={() => run({ kind: "st-sas", name, file: sample, mode: permission,
              https: protocol === "https", expiry: utc(s.minutes + Number(duration)) })}>Emitir SAS</button>
          </fieldset>}
          {sas && <>
            <p className="vm-billing">{sas.container}/{sas.blob} · {sas.permissions} · {sas.https ? "HTTPS" : "HTTP y HTTPS"} · {s.minutes >= sas.expires ? "Vencida" : "Vigente"} · {utc(sas.expires)}</p>
            <div className="actions">{["leer", "escribir"].map((mode) => <button key={mode} disabled={locked}
              onClick={() => run({ kind: "st-probe", mode })}>{mode === "leer" ? "Probar lectura" : "Probar escritura"}</button>)}</div>
            {admin && !t.done && <>
              <small>Las pruebas usan la SAS del proveedor. Comprobá ambos permisos antes de avanzar. El reloj solo avanza.</small>
              {advance("60", "Avanzar 1 hora")}
            </>}
          </>}
        </>}
      </>}
      <div className="vm-response" role="status">{last?.actor === t.actor && last.output}</div>
    </section>
  );
}
