import React, { useState } from "react";
import type { UnitSection } from "../../packages/model";
import { Figure } from "./Art";

function SubnetMap() {
  const [prefix, setPrefix] = useState(27);
  const size = 2 ** (32 - prefix);
  const end = 64 + size - 1;
  return (
    <figure className="concept">
      <figcaption>¿Caben 28 interfaces en el siguiente bloque libre?</figcaption>
      <p>La red 10.42.0.0/24 ya usa las direcciones .0 a .63. Elegí un prefijo para empezar en .64.</p>
      <div className="actions" role="group" aria-label="Prefijo de la subred">
        {[28, 27, 26].map((p) => (
          <button key={p} aria-pressed={p === prefix} onClick={() => setPrefix(p)}>/{p}</button>
        ))}
      </div>
      <div className="address-map" aria-hidden="true">
        {Array.from({ length: 128 }, (_, ip) => (
          <span key={ip} className={ip < 64 ? "occupied" : ip > end ? "free"
            : ip < 68 || ip === end ? "reserved" : "usable"} />
        ))}
      </div>
      <div className="map-key">
        <span className="occupied">En uso</span><span className="reserved">Reservada</span>
        <span className="usable">Utilizable</span><span className="free">Libre</span>
      </div>
      <p>Se muestran las primeras 128 direcciones, de izquierda a derecha y de arriba abajo. Cada cuadro representa una IP.</p>
      <div aria-live="polite">
        <b>10.42.0.64/{prefix} · {size} direcciones − 5 reservadas = {size - 5} utilizables</b>
        <p>Azure reserva .64 a .67 y .{end}. Podés asignar desde .68 hasta .{end - 1}.{" "}
          {size - 5 >= 28 ? "Caben las 28 interfaces." : "El bloque queda corto."}</p>
      </div>
      <small>Un /25 que empiece en .0 se superpone con el bloque en uso. El tamaño suficiente también debe caber en un rango libre.</small>
    </figure>
  );
}

function ReplicationMap() {
  const [mode, setMode] = useState("GZRS");
  const zonal = mode === "ZRS" || mode === "GZRS";
  const geo = mode === "GRS" || mode === "GZRS";
  return (
    <figure className="concept">
      <figcaption>¿Dónde queda cada copia de un blob?</figcaption>
      <div className="actions" role="group" aria-label="Redundancia de almacenamiento">
        {["LRS", "ZRS", "GRS", "GZRS"].map((code) => (
          <button key={code} aria-pressed={code === mode} onClick={() => setMode(code)}>{code}</button>
        ))}
      </div>
      <div aria-live="polite">
        <div className="replica-map">
          <div><b>Región primaria</b>
            <div className="replica-set">{[1, 2, 3].map((n) =>
              <span key={n}>{zonal ? "Zona " + n : "Copia " + n}</span>)}</div>
            <small>{zonal ? "Tres zonas · síncrona" : "Una ubicación · síncrona"}</small>
          </div>
          {geo && <><b>↓ Réplica asíncrona</b>
            <div><b>Región secundaria</b><p>Tres copias locales en una ubicación</p></div></>}
        </div>
        <p>{geo ? "Si falla la región primaria, la secundaria podría carecer de las últimas escrituras."
          : "Esta opción conserva todas las copias en la región primaria."}</p>
      </div>
    </figure>
  );
}

function CostModel() {
  const [machines, setMachines] = useState(2);
  const [hours, setHours] = useState(4);
  const compute = machines * hours * 3;
  return (
    <figure className="concept cost-model">
      <figcaption>¿Qué seguís pagando al desasignar las VM?</figcaption>
      <p>Tarifas ficticias. Cada VM cuesta 3 unidades por hora asignada. Conservás un único disco de datos de 8 unidades por todo el período. Omitimos otros cargos.</p>
      <label>
        Máquinas virtuales · {machines}
        <input type="range" min="1" max="6" value={machines} aria-label="Máquinas virtuales"
          onChange={(e) => setMachines(Number(e.target.value))} />
      </label>
      <label>
        Horas asignadas por VM · {hours}
        <input type="range" min="0" max="24" value={hours} aria-label="Horas asignadas por VM"
          onChange={(e) => setHours(Number(e.target.value))} />
      </label>
      <output aria-live="polite">
        {machines} × {hours} × 3 = {compute} de cómputo. Con el disco, {compute} + 8 = {compute + 8} unidades.
      </output>
      <p>{hours ? "Probá dejar las VM desasignadas durante todo el período llevando las horas a cero."
        : "El disco sigue aprovisionado. Las horas a cero solo eliminan el cargo de cómputo del ejemplo."}</p>
    </figure>
  );
}

export function ConceptFigure({ kind }: { kind: NonNullable<UnitSection["figure"]> }) {
  if (kind === "cost") return <CostModel />;
  if (kind === "cidr") return <SubnetMap />;
  if (kind === "replication") return <ReplicationMap />;
  return (
    <div className="concept">
      <Figure name="scope" />
      <p>Ana hereda lectura en Soporte por su grupo. Finanzas está en otra rama. Si Ana recibe Reader en la suscripción, podrá leer ambas ramas. Para limitarla a Soporte, hay que retirar el acceso más amplio.</p>
    </div>
  );
}
