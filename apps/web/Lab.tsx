import React, { useState } from "react";
import { MachinePortal } from "./MachinePortal";
import { StoragePortal } from "./StoragePortal";
import {
  ArrowRight,
  CheckCircle2,
  Circle,
  FlaskConical,
  Terminal,
  Monitor,
  Lightbulb,
  RotateCcw,
  Users, Server, ShieldCheck, Boxes, Database,
} from "lucide-react";
import type { Attempt, Lab as LabInfo, Transcript } from "../../packages/model";
import {
  findGroup,
  resourceScope,
  subscription,
  team,
} from "../../packages/simulation";
import type { Operation } from "../../packages/simulation";
import { runCommand } from "../../packages/commands";
import type { Send } from "./ui";
export function LabView({
  lab,
  t,
  send,
}: {
  lab: LabInfo;
  t: Attempt;
  send: Send;
}) {
  const [tab, setTab] = useState("portal"),
    [panel, setPanel] = useState(t.cloud.storage ? "Almacenamiento" : t.cloud.fleet ? "Máquinas virtuales" : "Directorio"),
    [groupName, setGroupName] = useState(""),
    [resourceName, setResourceName] = useState(""),
    [who, setWho] = useState("ana"),
    [group, setGroup] = useState(team),
    [scope, setScope] = useState(resourceScope("rg-soporte")),
    [role, setRole] = useState("Reader"),
    [target, setTarget] = useState("rg-soporte"),
    [cmd, setCmd] = useState(""),
    [region, setRegion] = useState("eastus");
  const [showHelp, setHelp] = useState(false);
  const [reviewHistory, setReviewHistory] = useState<Transcript[]>([]);
  const shell = tab === "ps" ? "ps" : "cli";
  const act = (
    type: "actor" | "hint" | "grade" | "shell" | "command",
    value?: string,
  ) => send({ type, id: t.id, value });
  const op = (op: Operation) => send({ type: "operation", id: t.id, op });
  const groups = Object.keys(t.cloud.groups),
    selected = findGroup(t.cloud, group) ?? groups[0],
    names = Object.keys(t.cloud.resources);
  const last = t.history.at(-1);
  return (
    <>
      <div className="kicker">
        <FlaskConical size={16} /> Laboratorio · {lab.kind}
      </div>
      <h1>{lab.title}</h1>
      <p className="lead">{lab.brief}</p>
      <div className="lab-layout">
        <section className="panel lab-work">
          <div className="panel-top">
            <span><b>Suscripción academia</b><small>Simulación sin cargos reales</small></span>
            <label>
              Identidad activa{" "}
              <select
                value={t.actor}
                disabled={t.done}
                onChange={(e) => act("actor", e.target.value)}
              >
                <option value="admin">Administrador</option>
                <option value="ana">Ana</option>
                <option value="luis">Luis</option>
              </select>
            </label>
          </div>
          <div className="tabs">
            {["portal", "cli", "ps"].map((k) => (
              <button
                key={k}
                aria-pressed={tab === k}
                onClick={async () => {
                  if (k !== "portal" && !t.done && !(await act("shell", k)))
                    return;
                  setTab(k);
                  setHelp(false);
                }}
              >
                {k === "portal" ? (
                  <Monitor size={16} />
                ) : (
                  <Terminal size={16} />
                )}{" "}
                {k === "portal"
                  ? "Portal"
                  : k === "cli"
                    ? "Azure CLI"
                    : "PowerShell"}
              </button>
            ))}
          </div>
            <div className="work-body" hidden={tab !== "portal"}>
              <div className="portal-nav" role="group" aria-label="Vista del portal">
                {([
                  ["Almacenamiento", Database],
                  ["Máquinas virtuales", Server], ["Directorio", Users],
                  ["Control de acceso", ShieldCheck], ["Recursos", Boxes],
                ] as const).map(([label, Icon]) =>
                  (label !== "Máquinas virtuales" || t.cloud.fleet) && (label !== "Almacenamiento" || t.cloud.storage) && (
                    <button key={label} aria-pressed={panel === label} onClick={() => setPanel(label)}>
                      <Icon size={16} />{label}
                    </button>
                  ))}
              </div>
              {panel === "Almacenamiento" ? (
                <StoragePortal key={t.id} t={t} operate={op} />
              ) : panel === "Máquinas virtuales" ? (
                <MachinePortal t={t} operate={op} />
              ) : panel === "Directorio" ? (
                <>
                  <h3>Grupos de seguridad</h3>
                  {groups.map((g) => (
                    <div className="data-row" key={g}>
                      <b>{g}</b>
                      <span>
                        {t.cloud.groups[g].join(", ") || "Sin miembros"}
                      </span>
                    </div>
                  ))}
                  {t.done ? (
                    <div>
                      <p>
                        Este intento está resuelto. Podés volver a practicar
                        desde el principio.
                      </p>
                      <button
                        onClick={() =>
                          send({ type: "lab", value: lab.id, mode: "nuevo" })
                        }
                      >
                        Practicar de nuevo
                      </button>
                    </div>
                  ) : (
                    t.actor !== "admin" && (
                      <div>
                        <p>
                          Para crear el grupo o agregar miembros, usá la
                          identidad Administrador del laboratorio.
                        </p>
                        <button onClick={() => act("actor", "admin")}>
                          Cambiar a Administrador
                        </button>
                      </div>
                    )
                  )}
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      const name = groupName.trim();
                      if (!name || t.done || t.actor !== "admin") return;
                      const profile = await op({ kind: "create-group", name });
                      const attempt = profile?.attempts.find(
                        (a) => a.id === t.id,
                      );
                      const created = attempt && findGroup(attempt.cloud, name);
                      if (created) {
                        setGroup(created);
                        setGroupName((draft) =>
                          draft.trim() === name ? "" : draft,
                        );
                      }
                    }}
                  >
                    <label>
                      Nuevo grupo
                      <input
                        value={groupName}
                        disabled={t.done}
                        autoCapitalize="none"
                        autoComplete="off"
                        spellCheck={false}
                        enterKeyHint="go"
                        onChange={(e) => setGroupName(e.target.value)}
                      />
                    </label>
                    <button
                      type="submit"
                      disabled={
                        t.done || t.actor !== "admin" || !groupName.trim()
                      }
                    >
                      Crear grupo
                    </button>
                  </form>
                  <fieldset disabled={t.done || t.actor !== "admin"}>
                    <label>
                      Grupo
                      <select
                        value={selected}
                        onChange={(e) => setGroup(e.target.value)}
                      >
                        {groups.map((g) => (
                          <option key={g}>{g}</option>
                        ))}
                      </select>
                    </label>
                    <label>
                      Miembro
                      <select
                        value={who}
                        onChange={(e) => setWho(e.target.value)}
                      >
                        <option value="ana">Ana</option>
                        <option value="luis">Luis</option>
                      </select>
                    </label>
                    <button
                      onClick={() =>
                        op({ kind: "member", name: selected, member: who })
                      }
                    >
                      Agregar miembro
                    </button>
                    <button onClick={() => op({ kind: "members", name: selected })}>
                      Comprobar miembros del grupo
                    </button>
                  </fieldset>
                </>
              ) : panel === "Control de acceso" ? (
                <>
                  <h3>Asignaciones de rol</h3>
                  {t.actor === "admin" ? (
                    <>
                      {t.cloud.grants.map((g, i) => (
                        <div key={i} className="data-row">
                          <span>
                            <b>{g.group}</b>
                            <small>
                              {g.role} · {g.scope.split("/").at(-1)}
                            </small>
                          </span>
                          <button
                            disabled={t.done}
                            onClick={() =>
                              op({
                                kind: "revoke",
                                name: g.group,
                                role: g.role,
                                scope: g.scope,
                              })
                            }
                          >
                            Retirar
                          </button>
                        </div>
                      ))}
                      <fieldset disabled={t.done}>
                        <label>
                          Grupo
                          <select
                            value={selected}
                            onChange={(e) => setGroup(e.target.value)}
                          >
                            {groups.map((g) => (
                              <option key={g}>{g}</option>
                            ))}
                          </select>
                        </label>
                        <label>
                          Rol
                          <select
                            value={role}
                            onChange={(e) => setRole(e.target.value)}
                          >
                            <option>Reader</option>
                            <option>Contributor</option>
                          </select>
                        </label>
                        <label>
                          Ámbito
                          <select
                            value={scope}
                            onChange={(e) => setScope(e.target.value)}
                          >
                            <option value={subscription}>
                              Suscripción completa
                            </option>
                            {names.map((n) => (
                              <option value={resourceScope(n)} key={n}>
                                {n}
                              </option>
                            ))}
                          </select>
                        </label>
                        <button
                          onClick={() =>
                            op({ kind: "assign", name: selected, role, scope })
                          }
                        >
                          Asignar rol
                        </button>
                      </fieldset>
                    </>
                  ) : (
                    <p>
                      Elegí Administrador para gestionar permisos en el
                      laboratorio.
                    </p>
                  )}
                </>
              ) : (
                <>
                  <h3>Grupos de recursos</h3>
                  <p>
                    Elegí un grupo para probar una operación con la identidad
                    activa.
                  </p>
                  <label>
                    Recurso
                    <select
                      value={target}
                      onChange={(e) => setTarget(e.target.value)}
                    >
                      {names.map((n) => (
                        <option key={n}>{n}</option>
                      ))}
                    </select>
                  </label>
                  <div className="actions">
                    <button
                      disabled={t.done}
                      onClick={() => op({ kind: "read", target })}
                    >
                      Consultar recurso
                    </button>
                    <button
                      disabled={t.done}
                      onClick={() => op({ kind: "probe", target, write: true })}
                    >
                      Probar escritura
                    </button>
                  </div>
                  <fieldset disabled={t.actor !== "admin" || t.done}>
                    <label>
                      Nombre del grupo nuevo
                      <input
                        value={resourceName}
                        onChange={(e) => setResourceName(e.target.value)}
                        placeholder="rg-demo"
                      />
                    </label>
                    <label>
                      Región
                      <select
                        value={region}
                        onChange={(e) => setRegion(e.target.value)}
                      >
                        <option>eastus</option>
                        <option>westeurope</option>
                      </select>
                    </label>
                    <button
                      onClick={() =>
                        op({
                          kind: "create-resource",
                          name: resourceName,
                          location: region,
                        })
                      }
                    >
                      Crear grupo de recursos
                    </button>
                  </fieldset>
                </>
              )}
              {last && panel !== "Máquinas virtuales" && panel !== "Almacenamiento" && (
                <pre className="output" aria-live="polite">
                  {last.output}
                </pre>
              )}
            </div>
          {tab !== "portal" && (
            <section className="terminal">
              <p>
                {tab === "cli" ? "Azure CLI" : "Azure PowerShell"} · intérprete
                local
              </p>
              <p>
                {t.done &&
                  "Intento resuelto. Podés consultar el estado final con la identidad que usaste. "}
                Escribí <b>ayuda</b> para ver los comandos disponibles.
              </p>
              {t.cloud.storage && <p>Archivos ficticios del aula · informe.csv, guia.txt y reserva.csv.
                {shell === "ps" && " Los contextos $ctx (blobs) y $ctxFiles (archivos) ya están preparados."}
                {" "}Restaurar, probar-sas y avanzar son instrucciones locales. El reloj avanza en minutos.</p>}
              {t.cloud.fleet && (
                <p>La instrucción <b>probar vm-pedidos</b> comprueba el servicio solo en el simulador.
                  Los comandos de cambio de tamaño se escriben en una sola línea.</p>
              )}
              <button
                aria-expanded={showHelp}
                onClick={() => setHelp(!showHelp)}
              >
                Comandos disponibles
              </button>
              {showHelp && <pre>{runCommand(t.cloud, t.actor, shell, "ayuda", t.done)}</pre>}
              {[...t.history.slice(-12), ...reviewHistory]
                .slice(-12)
                .map((h, i) => (
                  <pre key={i}>{"› " + h.command + "\n" + h.output}</pre>
                ))}
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const command = cmd.trim();
                  if (!command) return;
                  if (t.done) {
                    const output = runCommand(
                      t.cloud,
                      t.actor,
                      shell,
                      command,
                      true,
                    );
                    setReviewHistory((history) => [
                      ...history.slice(-11),
                      { shell, command, output },
                    ]);
                  } else if (!(await act("command", command))) return;
                  setCmd((draft) => (draft === cmd ? "" : draft));
                }}
              >
                <label>
                  Comando
                  <input
                    autoComplete="off"
                    autoCapitalize="none"
                    autoCorrect="off"
                    enterKeyHint="go"
                    spellCheck={false}
                    value={cmd}
                    onChange={(e) => setCmd(e.target.value)}
                    placeholder={
                      tab === "cli" ? "az group list" : "Get-AzResourceGroup"
                    }
                  />
                </label>
                <button type="submit" disabled={!cmd.trim()}>
                  Ejecutar <ArrowRight size={15} />
                </button>
              </form>
            </section>
          )}
          {t.history.length > 0 && (
            <details className="lab-activity">
              <summary>Historial del intento · {t.history.length}</summary>
              {t.history.slice().reverse().map((entry, i) => (
                <div key={i}>
                  {entry.actor && entry.at !== undefined && (
                    <small>
                      {new Date(entry.at).toLocaleString("es-AR")} · {entry.actor}
                      {!entry.command.startsWith("Portal ·") && (entry.shell === "ps" ? " · PowerShell" : " · Azure CLI")}
                    </small>
                  )}
                  <b>{entry.command}</b><pre>{entry.output}</pre>
                </div>
              ))}
            </details>
          )}
        </section>
        <aside className="panel lab-guide">
          <h3>{lab.kind === "Guiado" ? "Paso a paso" : "Pistas y evaluación"}</h3>
          <a href={"#clase/az" + lab.objective.slice(0, 3) + "-" + lab.objective.slice(4, 6) + "/" + lab.objective}>
            Repasar la clase · {lab.objective}
          </a>
          {(lab.kind === "Guiado"
            ? lab.steps
            : lab.steps.slice(0, t.hints)
          ).map((s, i) => (
            <p className="step" key={s}>
              <b>{i + 1}</b>
              {s}
            </p>
          ))}
          {lab.kind !== "Guiado" && (
            <button
              disabled={t.done || t.hints === 3}
              onClick={() => act("hint")}
            >
              <Lightbulb size={15} /> Ver pista ({t.hints}/3)
            </button>
          )}
          <hr />
          <button
            className="primary"
            disabled={t.done}
            onClick={() => act("grade")}
          >
            {t.done ? "Laboratorio resuelto" : "Evaluar mi trabajo"}
          </button>
          <div aria-live="polite">
            {t.checks.map((c) => (
              <p className="check" key={c.label}>
                {c.ok ? <CheckCircle2 /> : <Circle />}
                {c.label} · {c.ok ? "Cumplido" : "Pendiente"}
              </p>
            ))}
          </div>
          <button
            onClick={() => send({ type: "lab", value: lab.id, mode: "nuevo" })}
          >
            <RotateCcw size={14} /> Nuevo intento
          </button>
          <small>Los intentos anteriores se conservan en tu progreso.</small>
        </aside>
      </div>
    </>
  );
}
