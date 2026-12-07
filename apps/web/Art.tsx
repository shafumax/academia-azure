import React, { useId } from "react";
import cloudFigure from "../../content/es/imagenes/responsabilidad.svg";
import treeFigure from "../../content/es/imagenes/jerarquia.svg";
import identityFigure from "../../content/es/imagenes/identidad.svg";
import scopeFigure from "../../docs/imagenes/alcance-rol-lector.png";
export function Mark() {
  return (
    <svg
      width="35"
      height="35"
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
    >
      <path d="m4 31 14-25h7L11 31z" fill="#8ce9fc" />
      <path d="m21 18 8-1 8 14H14l4-7h9z" fill="#fff" />
    </svg>
  );
}
function Tile({
  x,
  y,
  w = 35,
  h = 22,
  tone = "#90c8ff",
  face = "#2868be",
}: {
  x: number;
  y: number;
  w?: number;
  h?: number;
  tone?: string;
  face?: string;
}) {
  const z = w * 0.5;
  return (
    <g stroke="#b4d9ff" strokeWidth="1" strokeLinejoin="round">
      <path
        d={`M${x},${y - h - z}l${w},${z} -${w},${z} -${w},-${z}Z`}
        fill={tone}
      />
      <path d={`M${x - w},${y - h}l${w},${z}v${h}l-${w},-${z}Z`} fill={face} />
      <path
        d={`M${x},${y - h + z}l${w},-${z}v${h}l-${w},${z}Z`}
        fill="#17468a"
      />
    </g>
  );
}
export function Topology({
  small = false,
  compute = false,
}: {
  small?: boolean;
  compute?: boolean;
}) {
  const id = useId().replace(/:/g, "");
  return (
    <svg
      className={small ? "mini-art" : "hero-art"}
      viewBox={small ? "24 8 320 182" : "0 0 400 220"}
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <pattern id={id} width="44" height="22" patternUnits="userSpaceOnUse">
          <path
            d="m0 0 44 22m0-22L0 22"
            stroke="#c1e5ff"
            strokeOpacity=".14"
            strokeWidth=".8"
          />
        </pattern>
      </defs>
      <rect width="400" height="220" fill={"url(#" + id + ")"} />
      <g stroke="#7ddaff" strokeWidth="2">
        <path d="m40 123 67 34 72-36 61 31 75-38" />
        <path d="m101 70 75 37 76-38 54 26" strokeDasharray="4 5" />
        <path d="m241 151 0 22-45 22" strokeDasharray="4 5" />
      </g>
      <Tile x={185} y={118} w={55} h={10} tone="#6795dd" />
      <Tile
        x={185}
        y={99}
        w={50}
        h={12}
        tone={compute ? "#9cdbce" : "#91c5ff"}
      />
      <Tile
        x={185}
        y={76}
        w={42}
        h={16}
        tone={compute ? "#bcece1" : "#b6e2ff"}
      />
      <path d="m169 60 15-8 17 9-16 8z" fill="#effaff" />
      <Tile x={85} y={133} w={24} h={12} />
      <Tile x={282} y={125} w={26} h={14} tone="#b2eee6" />
      <Tile x={105} y={70} w={21} h={10} />
      <g fill="#e6f7ff">
        <circle cx="41" cy="124" r="3" />
        <circle cx="306" cy="95" r="3" />
        <circle cx="196" cy="195" r="3" />
      </g>
    </svg>
  );
}
const diagrams: Record<string, { label: string; rows: string[][] }> = {
  cloud: {
    label: "Reparto de la administración en tres modelos de servicio",
    rows: [
      ["IaaS", "Tu equipo administra el sistema y la aplicación"],
      ["PaaS", "Tu equipo administra la aplicación"],
      ["SaaS", "Tu equipo configura identidades, acceso y datos"],
    ],
  },
  tree: {
    label: "De la organización al recurso",
    rows: [
      ["Grupo de administración", "Agrupa suscripciones"],
      ["Suscripción", "Contiene rg-soporte y rg-finanzas"],
      ["Grupo de recursos", "rg-soporte contiene la VM de Soporte"],
    ],
  },
  identity: {
    label: "Membresía y acceso de Ana",
    rows: [
      ["Ana", "Identidad en el directorio"],
      ["Equipo-Soporte", "Grupo de seguridad que contiene a Ana"],
      ["Asignación de rol", "Vincula el grupo con un ámbito"],
    ],
  },
  scope: {
    label: "Hasta dónde llega la asignación Reader",
    rows: [
      ["Suscripción", "Contiene ambos equipos"],
      ["rg-soporte", "Reader asignado aquí → VM de Soporte"],
      ["rg-finanzas", "Fuera del ámbito de la asignación"],
    ],
  },
};
export function Figure({ name }: { name: string }) {
  const d = diagrams[name];
  const sources: Record<string, string> = {
    cloud: cloudFigure,
    tree: treeFigure,
    identity: identityFigure,
    scope: scopeFigure,
  };
  return (
    <figure className="figure">
      <figcaption>{d.label}</figcaption>
      <img
        className="lesson-image"
        src={sources[name]}
        alt={d.rows.map(([k, v]) => k + ": " + v).join(". ")}
      />
      <div className="figure-flow">
        {d.rows.map(([a, b]) => (
          <div key={a}>
            <b>{a}</b>
            <span>{b}</span>
          </div>
        ))}
      </div>
    </figure>
  );
}
