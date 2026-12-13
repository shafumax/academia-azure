import React, { useState } from "react";
import { Activity, ArrowLeft, CheckCircle2, Cpu, HardDrive, MemoryStick, Monitor,
  Play, Power, RefreshCw, Search, Unplug } from "lucide-react";
import type { Attempt, Profile } from "../../packages/model";
import { canAccess, type Operation } from "../../packages/simulation";
import { sizes, powerLabels, type Size } from "../../packages/machines";

export function MachinePortal({ t, operate }: {
  t: Attempt;
  operate: (operation: Operation) => Promise<Profile | undefined>;
}) {
  const [filter, setFilter] = useState("");
  const [selected, setSelected] = useState("");
  const [nextSize, setNextSize] = useState<Size>();
  const [busy, setBusy] = useState(false);
  const fleet = t.cloud.fleet!;
  const items = fleet.items.filter((item) => canAccess(t.cloud, t.actor, item.group));
  const visible = items.filter((item) =>
    [item.name, item.group, item.size, powerLabels[item.power]].join(" ").toLowerCase().includes(filter.trim().toLowerCase()));
  const vm = items.find((item) => item.name === selected);
  const last = t.history.at(-1);
  if (!vm) return (
    <section className="vm-pane">
      <header><Monitor size={21} /><h2>Máquinas virtuales</h2><span className="vm-count">{visible.length}</span></header>
      <p>Suscripción academia · Este de EE. UU.</p>
      <label className="vm-search">
        <Search size={17} />
        <input type="search" aria-label="Filtrar máquinas virtuales" placeholder="Filtrar por máquina, grupo o estado"
          value={filter} onChange={(e) => setFilter(e.target.value)} />
      </label>
      <small>Se muestran los recursos que puede leer la identidad activa.</small>
      {visible.map((item) => (
        <button className="vm-row" key={item.name} onClick={() => { setSelected(item.name); setNextSize(undefined); }}>
          <Monitor size={19} />
          <span><b>{item.name}</b><small>{item.group} · {item.size}</small></span>
          <span className={"vm-badge " + item.power}>{powerLabels[item.power]}</span>
        </button>
      ))}
      {!visible.length && <p role="status">No hay máquinas visibles que coincidan con el filtro.</p>}
    </section>
  );
  const writable = canAccess(t.cloud, t.actor, vm.group, true);
  const fixed = !writable || t.done || busy;
  const current = sizes[vm.size];
  const run = async (kind: string, size?: Size) => {
    if (busy || t.done) return;
    setBusy(true);
    try {
      await operate({ kind, size, target: vm.group, name: vm.name });
    } finally {
      setBusy(false);
    }
  };
  const status = last?.output;
  return (
    <section className="vm-pane">
      <button className="link" onClick={() => setSelected("")}><ArrowLeft size={15} /> Máquinas virtuales</button>
      <header><Monitor size={21} /><h2>{vm.name}</h2>
        <span className={"vm-badge " + vm.power}>{powerLabels[vm.power]}</span>
      </header>
      <p>{vm.group} · {t.cloud.resources[vm.group]} · {vm.size}</p>
      <div className="vm-specs">
        <span><Cpu size={17} /> {current.cpu} vCPU</span>
        <span><MemoryStick size={17} /> {current.ram} GiB RAM</span>
        <span><HardDrive size={17} /> Disco de {vm.disk} GiB</span>
      </div>
      <div className="vm-billing">
        <b>Cómputo bajo demanda · {vm.power === "deallocated" ? "Sin cargo" : "Facturable"}</b>
        <small>{vm.power === "stopped" && "El apagado del sistema mantiene la capacidad asignada. "}
          El disco persistente sigue generando cargos simulados.</small>
      </div>
      <div className="actions vm-toolbar vm-observe">
        <button onClick={() => run("vm-show")} disabled={busy || t.done}><RefreshCw size={15} /> Consultar estado</button>
        <button onClick={() => run("vm-test")} disabled={busy || t.done}><Activity size={15} /> Probar servicio</button>
      </div>
      <div role="status" className="vm-response">
        {last && last.actor === t.actor && last.command.includes(vm.name) && (
          status?.startsWith("{") ? <span><CheckCircle2 size={15} /> Estado consultado · {powerLabels[vm.power]}</span>
            : status
        )}
      </div>
      {!writable && <p>Solo lectura. Para cambiar la VM elegí Administrador.</p>}
      <div className="actions vm-toolbar">
        <button disabled={fixed || vm.power === "running"} onClick={() => run("vm-start")}><Play size={15} /> Iniciar</button>
        <button disabled={fixed || vm.power !== "running"} onClick={() => run("vm-stop")}><Power size={15} /> Apagar SO</button>
        <button disabled={fixed || vm.power === "deallocated"} onClick={() => run("vm-deallocate")}><Unplug size={15} /> Desasignar</button>
      </div>
      <details className="vm-sizes">
        <summary>Cambiar tamaño</summary>
        <p>En este ejercicio los otros tamaños requieren cambiar de clúster. Desasignar interrumpe el servicio hasta el próximo inicio.</p>
        <fieldset disabled={fixed}>
          <legend>Tamaños disponibles en la región</legend>
          {(Object.keys(sizes) as Size[]).map((size) => (
            <label key={size}>
              <input type="radio" name="vm-sku" value={size} checked={(nextSize ?? vm.size) === size}
                onChange={() => setNextSize(size)} />
              <span>{size}{size === vm.size ? " · actual" : ""}
                <small>{sizes[size].cpu} vCPU · {sizes[size].ram} GiB de RAM</small>
              </span>
            </label>
          ))}
          <button className="primary" disabled={!nextSize || nextSize === vm.size}
            onClick={() => run("vm-resize", nextSize)}>Aplicar tamaño</button>
        </fieldset>
      </details>
    </section>
  );
}
