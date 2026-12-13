import React, { useEffect } from "react";
import { ConceptFigure } from "./ConceptFigure";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Route,
} from "lucide-react";
import type {
  Catalog,
  Track,
  Exam,
  Lesson,
  Profile,
  Unit,
} from "../../packages/model";
import { go, type Send } from "./ui";
import { courseInfo } from "../../packages/courses";
import { answerState } from "../../packages/learning/evidence";
export function examTitle(e: Exam) {
  if (e.mode === "diagnostico") return "Diagnóstico de entrada a AZ-104";
  if (e.mode === "validacion") return "Comprobación final de la ruta";
  if (e.mode === "integral") return "Simulacro integral " + e.track;
  if (e.mode === "unidad") return "Evaluación final del tema";
  return e.mode === "ensayo" ? "Miniensayo" : "Prueba de módulo inicial";
}
async function openControl(send: Send, track: Track, mode: "diagnostico" | "validacion") {
  const state = await send({ type: "exam", value: track, mode });
  const exam = state?.exams.find((e) => e.track === track && e.mode === mode);
  if (exam) go("intento/" + exam.id);
}
export async function startCourse(send: Send, track: Track, lesson?: string) {
  const mode = lesson ? "unidad" : "integral";
  const p = await send({ type: "exam", value: track, mode, id: lesson });
  const exam = p?.exams.findLast(
    (e) =>
      e.track === track &&
      e.mode === mode &&
      e.lesson === lesson &&
      !e.finished,
  );
  if (exam) go("intento/" + exam.id);
}
export function domainScores(e: Exam, c: Catalog) {
  const byId = new Map(c.questions.map((q) => [q.id, q]));
  const unitDomains = new Map(c.lessons.map((l) => [l.id, l.unit?.domain]));
  return courseInfo[e.track].domains.map((title, i) => {
    const results = e.results.filter(
      (r) => unitDomains.get(byId.get(r.id)?.lesson ?? "") === i + 1,
    );
    return {
      title,
      hits: results.filter((r) => r.hit).length,
      count: results.length,
      complete: results.filter((r) =>
        answerState(e.answers[r.id], byId.get(r.id)?.pick) === "complete",
      ).length,
    };
  });
}
export function CourseRoute({
  track,
  c,
  p,
  send,
}: {
  track: Track;
  c: Catalog;
  p: Profile;
  send: Send;
}) {
  const info = courseInfo[track];
  const diagnostic = p.exams.find((e) => e.mode === "diagnostico");
  const validation = p.exams.find((e) => e.track === track && e.mode === "validacion");
  const { domains, weights } = info;
  const modules = c.lessons.filter((l) => l.track === track && l.unit);
  const objectives = modules.reduce((n, l) => n + l.unit!.sections.length, 0);
  const passed = (id: string) =>
    p.exams.some(
      (e) => e.lesson === id && e.finished && e.results.every((r) => r.hit),
    );
  const solved = (id: string) =>
    p.workshops?.[id]?.checks.every(Boolean) &&
    p.decisions?.["reto-" + id]?.ok &&
    (!c.exercises.some((x) => x.lesson === id) ||
      p.exercises?.some((x) => x.lesson === id && x.done));
  const last = p.exams.findLast(
    (e) => e.track === track && e.mode === "integral" && e.finished,
  );
  const scores = last ? domainScores(last, c) : [];
  const next = modules.find(
    (l) => !p.read.includes(l.id) || !solved(l.id) || !passed(l.id),
  );
  const routeLabs = c.labs.filter((l) => l.objective.startsWith(track.slice(3) + "."));
  const pendingLab = routeLabs.find((l) => !p.attempts.some((a) => a.scenario === l.id && a.done));
  const weakest = scores.filter((s) => s.complete >= 2).sort(
    (a, b) => a.hits / a.complete - b.hits / b.complete,
  )[0];
  const needsResponses = scores.some((s) => s.complete < s.count && s.hits / s.count < 0.8);
  return (
    <>
      <p className="lead">
        Estudiá los {objectives} objetivos de {track} en {modules.length}{" "}
        módulos. Cada dominio incluye casos de administración y una evaluación
        por módulo.
      </p>
      <div className="panel">
        <h2>Antes de empezar</h2>
        <p>
          {info.prereq} Hacé los casos con tus propias palabras antes de
          consultar la solución. Cada apartado tiene una pregunta de lectura.
          El final del tema incluye otro caso por objetivo.
        </p>
        <div className="actions">
          {c.lessons
            .filter((l) => l.track === track && !l.unit)
            .map((l) => (
              <button key={l.id} onClick={() => go("clase/" + l.id)}>
                <BookOpen size={15} />
                {l.title}
              </button>
            ))}
          {routeLabs.map((lab) => (
            <button key={lab.id} onClick={() => go("lab/" + lab.id)}>
              {lab.title}
            </button>
          ))}
          {track === "AZ-104" && <button onClick={() => openControl(send, track, "diagnostico")}>
            {diagnostic?.finished ? "Revisar diagnóstico de entrada" : "Diagnóstico de entrada · 5 preguntas"}
          </button>}
        </div>
      </div>
      {track === "AZ-104" && (
        <div className="panel">
          <h2>Laboratorios de diagnóstico</h2>
          <p>
            Aplicá un cambio y demostrá con sondas qué ocurrió. Podés retomar el
            ensayo desde el módulo.
          </p>
          <div className="actions">
            {c.exercises.map((x) => (
              <button
                key={x.lesson}
                onClick={() => go("clase/" + x.lesson + "/diagnostico")}
              >
                {x.title}
              </button>
            ))}
          </div>
        </div>
      )}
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
          Guía de habilidades vigente desde el {info.revision}. Las preguntas de
          práctica son originales de la academia.
        </p>
        <p>
          {modules.filter((l) => p.read.includes(l.id)).length}/{modules.length}{" "}
          módulos leídos · {modules.filter((l) => solved(l.id)).length}/
          {modules.length} prácticas completas ·{" "}
          {modules.filter((l) => passed(l.id)).length}/{modules.length}
          evaluaciones con todos los objetivos acertados en un intento.
        </p>
        <p>
          El simulacro selecciona 40 preguntas originales entre los{" "}
          {domains.length}
          dominios y guarda las respuestas durante {info.minutes} minutos. Como
          referencia de estudio de la academia, buscá al menos un 80 % en cada
          dominio y volvé sobre los errores. Microsoft utiliza una escala de
          puntuación propia.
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
        ) : weakest && weakest.hits / weakest.complete < 0.8 ? (
          <p>Priorizá {weakest.title.toLowerCase()} en tu próximo repaso.</p>
        ) : needsResponses ? (
          <p>En el último simulacro quedaron preguntas sin completar. Volvé a practicar esos objetivos antes de valorar tu preparación.</p>
        ) : pendingLab ? (
          <p>
              Para completar la práctica, abrí{" "}
              <button className="link" onClick={() => go("lab/" + pendingLab.id)}>
              {pendingLab.title}
            </button>
            .
          </p>
        ) : !last ? (
          <p>
            Ya completaste los módulos y sus prácticas. Hacé el simulacro para
            medir cómo integrás los dominios bajo tiempo.
          </p>
        ) : !validation?.finished ? (
          <p>Completaste la práctica por dominio. Resolvé la comprobación final con casos reservados para esta etapa.</p>
        ) : validation.results.some((result) => !result.hit) ? (
          <p>Revisá los casos pendientes de tu comprobación final y practicá esas habilidades en el aula.</p>
        ) : (
          <p>
            <b>Objetivo de preparación de la academia alcanzado.</b> Completaste
            los {modules.length} módulos, sus prácticas y el criterio interno
            por dominio. Contrastá tus resultados con la práctica de Microsoft
            antes de elegir fecha.
          </p>
        )}
        <div className="actions">
          <button className="primary" onClick={() => startCourse(send, track)}>
            <ClipboardCheck size={16} />
            Abrir simulacro integral
          </button>
          {last && (
            <button onClick={() => go("intento/" + last.id)}>
              Revisar último simulacro
            </button>
          )}
        </div>
        <h3>Comprobación final de la ruta</h3>
        <p>Reservá estos {domains.length} casos para cuando termines de estudiar. Hay uno por dominio, con una sola entrega por perfil y revisión posterior.</p>
        <button onClick={() => openControl(send, track, "validacion")}>
          {validation?.finished ? "Revisar comprobación final" : validation ? "Retomar comprobación final" : "Abrir comprobación final"}
        </button>
        <p>
          <a
            href={
              "https://learn.microsoft.com/es-es/credentials/certifications/" +
              info.credential +
              "/"
            }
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
            href={
              "https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/" +
              track.toLowerCase()
            }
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
export function UnitReading({
  labs,
  unit,
  track,
  target,
  checkpoint,
}: {
  track: Track;
  unit: Unit;
  labs: Catalog["labs"];
  target?: string;
  checkpoint: (topic: string) => React.ReactNode;
}) {
  useEffect(() => {
    if (target) document.getElementById("tema-" + target)?.scrollIntoView();
  }, [target, unit]);
  return (
    <>
      <div className="panel">
        <small>
          {courseInfo[track].domains[unit.domain - 1]} · Conocimientos previos
        </small>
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
            <div className="criterion">
              <h3>{s.criterion.title}</h3>
              <p>{s.criterion.text}</p>
              {s.criterion.source && (
                <a href={s.criterion.source} target="_blank" rel="noreferrer">
                  Consultar el detalle técnico en Microsoft Learn ↗
                </a>
              )}
            </div>
          {s.figure && <ConceptFigure kind={s.figure} />}
          {s.example && (
            <figure>
              <figcaption>{s.example.title}</figcaption>
              <pre>
                <code>{s.example.code}</code>
              </pre>
              <p>{s.example.interpretation}</p>
            </figure>
          )}
          <h3>Aplicalo al caso</h3>
          <p>{s.task}</p>
          <details>
            <summary>Ver el razonamiento</summary>
            <p>{s.solution}</p>
          </details>
          <a href={s.source} target="_blank" rel="noreferrer">
            Profundizar en Microsoft Learn ↗
          </a>
            {labs.filter((lab) => lab.objective === s.id).map((lab) => (
              <div className="actions" key={lab.id}>
                <button onClick={() => go("lab/" + lab.id)}>Laboratorio · {lab.title}</button>
              </div>
            ))}
          {checkpoint(s.id)}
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
  const draft = p.workshopDrafts?.[l.id];
  if (!draft) return (
    <section className="panel curriculum-domain">
      <h2>{w.title}</h2>
      <button onClick={() => send({ type: "open", id: l.id })}>Abrir taller</button>
    </section>
  );
  const { values, guided } = draft;
  const same = previous && values.every((v, i) => v === previous.values[i]);
  return (
    <section className="panel curriculum-domain">
      <small>Taller de configuración</small>
      <h2>{w.title}</h2>
      <p>{w.brief}</p>
      <button
        aria-expanded={guided}
        onClick={() => send({ type: "workshopEdit", id: l.id, guided: true })}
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
              onChange={(e) => {
                const optionIndex = Number(e.target.value);
                void send({ type: "workshopEdit", id: l.id, index: i, optionIndex });
              }}
            >
              <option value={-1}>Elegí una configuración</option>
              {draft.order[i].map((j) => (
                <option key={j} value={j}>
                  {f.options[j]}
                </option>
              ))}
            </select>
          </label>
        ))}
      </div>
      <button
        className="primary"
        disabled={values.includes(-1)}
        onClick={() => send({ type: "workshop", id: l.id, guided })}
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
