import React, { useEffect, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Route,
} from "lucide-react";
import type {
  Catalog,
  Exam,
  Lesson,
  Profile,
  Unit,
} from "../../packages/model";
import { go, type Send } from "./ui";
export const domains = [
  "Conceptos de nube",
  "Arquitectura y servicios",
  "Administración y gobernanza",
];
const weights = ["25–30 %", "35–40 %", "30–35 %"];
export function examTitle(e: Exam) {
  if (e.mode === "integral") return "Simulacro integral AZ-900";
  if (e.mode === "unidad") return "Evaluación de módulo";
  return e.mode === "ensayo" ? "Miniensayo" : "Prueba de módulo inicial";
}
export async function startFundamentals(send: Send, lesson?: string) {
  const mode = lesson ? "unidad" : "integral";
  const p = await send({ type: "exam", value: "AZ-900", mode, id: lesson });
  const exam = p?.exams.findLast(
    (e) =>
      e.track === "AZ-900" &&
      e.mode === mode &&
      e.lesson === lesson &&
      !e.finished,
  );
  if (exam) go("intento/" + exam.id);
}
export function domainScores(e: Exam, c: Catalog) {
  const byId = new Map(c.questions.map((q) => [q.id, q]));
  const unitDomains = new Map(c.lessons.map((l) => [l.id, l.unit?.domain]));
  return domains.map((title, i) => {
    const results = e.results.filter(
      (r) => unitDomains.get(byId.get(r.id)?.lesson ?? "") === i + 1,
    );
    return {
      title,
      hits: results.filter((r) => r.hit).length,
      count: results.length,
    };
  });
}
export function FundamentalsRoute({
  c,
  p,
  send,
}: {
  c: Catalog;
  p: Profile;
  send: Send;
}) {
  const modules = c.lessons.filter((l) => l.unit);
  const passed = (id: string) =>
    p.exams.some(
      (e) => e.lesson === id && e.finished && e.results.every((r) => r.hit),
    );
  const solved = (id: string) =>
    p.workshops?.[id]?.checks.every(Boolean) && p.decisions?.["reto-" + id]?.ok;
  const last = p.exams.findLast((e) => e.mode === "integral" && e.finished);
  const scores = last ? domainScores(last, c) : [];
  const next = modules.find(
    (l) => !p.read.includes(l.id) || !solved(l.id) || !passed(l.id),
  );
  const weakest = [...scores].sort(
    (a, b) => a.hits / a.count - b.hits / b.count,
  )[0];
  return (
    <>
      <p className="lead">
        Preparación en español para los 57 objetivos de AZ-900. Empezá con las
        dos clases introductorias y avanzá por los tres dominios.
      </p>
      <div className="panel">
        <h2>Antes de empezar</h2>
        <p>
          Alcanza con saber usar un navegador. Hacé los casos con tus propias
          palabras antes de consultar la solución. Cada módulo termina con un
          taller, un reto sin guía y una evaluación.
        </p>
        <div className="actions">
          {c.lessons
            .filter((l) => l.track === "AZ-900" && !l.unit)
            .map((l) => (
              <button key={l.id} onClick={() => go("clase/" + l.id)}>
                <BookOpen size={15} />
                {l.title}
              </button>
            ))}
        </div>
      </div>
      {domains.map((d, i) => (
        <section className="panel curriculum-domain" key={d}>
          <small>
            Dominio {i + 1} · {weights[i]} del examen
          </small>
          <h2>{d}</h2>
          {modules
            .filter((l) => l.unit?.domain === i + 1)
            .map((l) => (
              <button
                key={l.id}
                className="lesson-row"
                onClick={() => go("clase/" + l.id)}
              >
                {p.read.includes(l.id) ? <CheckCircle2 /> : <BookOpen />}
                <span>
                  <b>{l.title}</b>
                  <small>
                    {l.unit!.sections.length} objetivos · {l.minutes} min ·{" "}
                    {solved(l.id) ? "Práctica resuelta" : "Práctica disponible"}
                  </small>
                </span>
                <ArrowRight size={16} />
              </button>
            ))}
        </section>
      ))}
      <section className="panel curriculum-domain">
        <h2>Preparación para rendir</h2>
        <p>
          Guía de habilidades vigente desde el 20 de julio de 2026. Las
          preguntas de práctica son originales de la academia.
        </p>
        <p>
          {modules.filter((l) => p.read.includes(l.id)).length}/11 módulos
          leídos · {modules.filter((l) => solved(l.id)).length}/11 prácticas
          completas · {modules.filter((l) => passed(l.id)).length}/11
          evaluaciones con todos los objetivos acertados en un intento.
        </p>
        <p>
          El simulacro selecciona 40 preguntas originales entre los tres
          dominios y guarda las respuestas durante 45 minutos. Como referencia
          de estudio de la academia, buscá al menos un 80 % en cada dominio y
          volvé sobre los errores. Microsoft utiliza una escala de puntuación
          propia.
        </p>
        {last && (
          <p>
            <b>Último simulacro</b> ·{" "}
            {scores
              .map((s) => s.title + " " + s.hits + "/" + s.count)
              .join(" · ")}
          </p>
        )}
        {next ? (
          <p>
            Tu próximo módulo para repasar es{" "}
            <button className="link" onClick={() => go("clase/" + next.id)}>
              {next.title}
            </button>
            .
          </p>
        ) : weakest && weakest.hits / weakest.count < 0.8 ? (
          <p>Priorizá {weakest.title.toLowerCase()} en tu próximo repaso.</p>
        ) : !last ? (
          <p>
            Ya completaste los módulos y sus prácticas. Hacé el simulacro para
            medir cómo integrás los tres dominios bajo tiempo.
          </p>
        ) : (
          <p>
            <b>Objetivo de preparación de la academia alcanzado.</b> Completaste
            los once módulos, sus prácticas y el criterio interno por dominio.
            Contrastá tus resultados con la práctica de Microsoft antes de
            elegir fecha.
          </p>
        )}
        <div className="actions">
          <button className="primary" onClick={() => startFundamentals(send)}>
            <ClipboardCheck size={16} />
            Abrir simulacro integral
          </button>
          {last && (
            <button onClick={() => go("intento/" + last.id)}>
              Revisar último simulacro
            </button>
          )}
        </div>
        <p>
          <a
            href="https://learn.microsoft.com/es-es/credentials/certifications/azure-fundamentals/"
            target="_blank"
            rel="noreferrer"
          >
            Práctica oficial y registro del examen ↗
          </a>{" "}
          ·{" "}
          <a href="https://aka.ms/examdemo" target="_blank" rel="noreferrer">
            Probar la interfaz oficial ↗
          </a>
          {" · "}
          <a
            href="https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/az-900"
            target="_blank"
            rel="noreferrer"
          >
            Consultar la guía vigente ↗
          </a>
        </p>
      </section>
    </>
  );
}
export function UnitReading({ unit, target }: { unit: Unit; target?: string }) {
  useEffect(() => {
    if (target) document.getElementById("tema-" + target)?.scrollIntoView();
  }, [target, unit]);
  return (
    <>
      <div className="panel">
        <small>{domains[unit.domain - 1]} · Conocimientos previos</small>
        <p>{unit.prereq}</p>
        <details>
          <summary>Vocabulario del módulo</summary>
          <dl>
            {unit.notebook.terms.map(([term, meaning]) => (
              <React.Fragment key={term}>
                <dt>
                  <b>{term}</b>
                </dt>
                <dd>{meaning}</dd>
              </React.Fragment>
            ))}
          </dl>
        </details>
        <figure className="unit-diagram">
          <figcaption>
            <Route size={18} />
            {unit.diagram.title}
          </figcaption>
          <div className="diagram-lanes">
            {unit.diagram.rows.map((row) => (
              <DiagramLane key={row[0]} row={row} />
            ))}
          </div>
        </figure>
      </div>
      {unit.sections.map((s) => (
        <section
          key={s.id}
          id={"tema-" + s.id}
          className="panel curriculum-domain reading"
        >
          <small>{s.id}</small>
          <h2>{s.title}</h2>
          <p>{s.theory}</p>
          <h3>Aplicalo al caso</h3>
          <p>{s.task}</p>
          <details>
            <summary>Ver el razonamiento</summary>
            <p>{s.solution}</p>
          </details>
          <a href={s.source} target="_blank" rel="noreferrer">
            Profundizar en Microsoft Learn ↗
          </a>
        </section>
      ))}
      <section className="panel curriculum-domain">
        <small>Práctica guiada</small>
        <h2>{unit.notebook.caption}</h2>
        <div className="evidence-table">
          <table aria-label={unit.notebook.caption}>
            <thead>
              <tr>
                {unit.notebook.columns.map((col) => (
                  <th key={col} scope="col">
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {unit.notebook.rows.map((row) => (
                <tr key={row[0]}>
                  {row.map((cell, i) => (
                    <td key={i}>{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>{unit.notebook.prompt}</p>
        <details>
          <summary>Contrastar mi interpretación</summary>
          <p>{unit.notebook.why}</p>
        </details>
      </section>
    </>
  );
}
function DiagramLane({ row }: { row: string[] }) {
  const wrap = (label: string) => {
    const lines: string[] = [""];
    for (const word of label.split(" ")) {
      const i = lines.length - 1;
      const line = (lines[i] + " " + word).trim();
      if (line.length > 25 && lines[i]) lines.push(word);
      else lines[i] = line;
    }
    return lines;
  };
  return (
    <svg
      viewBox="0 0 240 228"
      role="img"
      aria-label={row.join(" → ")}
      className="diagram-lane"
    >
      <path
        d="M120 61v23m-5-6 5 6 5-6 M120 141v23m-5-6 5 6 5-6"
        fill="none"
        stroke="var(--blue)"
        strokeWidth="2"
      />
      {row.map((label, i) => {
        const y = 4 + i * 80,
          lines = wrap(label);
        return (
          <g key={i}>
            <rect
              x="4"
              y={y}
              width="232"
              height="57"
              rx="9"
              fill={i === 2 ? "var(--mint)" : "var(--pale)"}
              stroke="var(--line)"
            />
            <text
              textAnchor="middle"
              fill="var(--text)"
              fontSize="14"
              fontWeight={i === 0 ? 700 : 500}
            >
              {lines.map((line, j) => (
                <tspan
                  key={j}
                  x="120"
                  y={y + 33 - (lines.length - 1) * 8 + j * 16}
                >
                  {line}
                </tspan>
              ))}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
export function UnitWorkshop({
  l,
  p,
  send,
}: {
  l: Lesson;
  p: Profile;
  send: Send;
}) {
  const w = l.unit!.workshop,
    previous = p.workshops?.[l.id];
  const [values, setValues] = useState<number[]>(
    previous?.values ?? w.fields.map(() => -1),
  );
  const [guided, setGuided] = useState(previous?.guided ?? false);
  const same = previous && values.every((v, i) => v === previous.values[i]);
  return (
    <section className="panel curriculum-domain">
      <small>Taller de configuración</small>
      <h2>{w.title}</h2>
      <p>{w.brief}</p>
      <button
        aria-expanded={guided}
        onClick={() => setGuided(true)}
        disabled={guided}
      >
        Consultar orientación
      </button>
      {guided && <p>{w.hint}</p>}
      <div className="workshop-fields">
        {w.fields.map((f, i) => (
          <label key={f.label}>
            {f.label}
            <select
              value={values[i]}
              onChange={(e) =>
                setValues((old) =>
                  old.map((v, j) => (j === i ? Number(e.target.value) : v)),
                )
              }
            >
              <option value={-1}>Elegí una configuración</option>
              {f.options.map((o, j) => (
                <option key={o} value={j}>
                  {o}
                </option>
              ))}
            </select>
          </label>
        ))}
      </div>
      <button
        className="primary"
        disabled={values.includes(-1)}
        onClick={() => send({ type: "workshop", id: l.id, values, guided })}
      >
        Validar configuración
      </button>
      {same && (
        <div aria-live="polite">
          <h3>
            {previous.checks.every(Boolean)
              ? "Configuración resuelta"
              : "Revisá la configuración"}
          </h3>
          {previous.checks.map((ok, i) => (
            <p key={i}>
              <b>
                {w.fields[i].label} · {ok ? "Correcto" : "Revisar"}
              </b>
              <br />
              {previous.feedback[i]}
            </p>
          ))}
        </div>
      )}
    </section>
  );
}
