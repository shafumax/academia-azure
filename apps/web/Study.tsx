import { courseInfo } from "../../packages/courses";
import React, { useState, useEffect } from "react";
import {
  ArrowRight,
  BookOpen,
  Clock3,
  ClipboardCheck,
  CheckCircle2,
} from "lucide-react";
import type { Catalog, Profile, Exam, Track } from "../../packages/model";
import { go, percent } from "./ui";
import type { Send } from "./ui";
import { domainScores, examTitle, startCourse } from "./Course";
import { answerState, lessonEvidence } from "../../packages/learning/evidence";
export function ExamView({
  exam,
  catalog,
  send,
}: {
  exam: Exam;
  catalog: Catalog;
  send: Send;
}) {
  const complete = (id: string) => {
    const given = exam.answers[id],
      q = catalog.questions.find((q) => q.id === id);
    return answerState(given, q?.pick) === "complete";
  };
  const answered = exam.ids.filter(complete).length;
  const [now, setTime] = useState(Date.now()),
    [confirm, setConfirm] = useState(false);
  const [cursor, setCursor] = useState(() =>
    Math.max(
      0,
      exam.ids.findIndex((id) => !complete(id)),
    ),
  );
  const paged = exam.mode === "integral" && !exam.finished;
  const visible = paged ? [exam.ids[cursor]] : exam.ids;
  useEffect(() => {
    if (!exam.deadline || exam.finished) return;
    const timer = setInterval(() => setTime(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [exam.id, exam.finished]);
  useEffect(() => {
    if (exam.deadline && !exam.finished && now >= exam.deadline) {
      void send({ type: "submit", id: exam.id });
    }
  }, [now, exam.finished, exam.deadline]);
  const seconds = exam.deadline
    ? Math.max(0, Math.ceil((exam.deadline - now) / 1000))
    : 0;
  const total = exam.results.filter((r) => r.hit).length;
  const newItems = exam.firstSeen && new Set(exam.firstSeen);
  const newHits = exam.results.filter((r) => r.hit && newItems?.has(r.id)).length;
  return (
    <>
      <div className="kicker">
        <ClipboardCheck size={16} />
        {exam.track} · Evaluación
      </div>
      <h1>{exam.finished ? "Resultados del intento" : examTitle(exam)}</h1>
      <p className="lead">
        {exam.finished
          ? total +
            " de " +
            exam.ids.length +
            " respuestas correctas. Revisá cada explicación y retomá la clase asociada."
          : (exam.lesson
              ? catalog.lessons.find((l) => l.id === exam.lesson)?.title + " · "
              : "") + "Tus respuestas se guardan al seleccionarlas."}
      </p>
      <div className="exam-meta">
        {exam.finished ? <CheckCircle2 /> : <Clock3 />}
        {exam.finished
          ? "Intento finalizado"
          : exam.deadline
            ? "Tiempo restante " +
              Math.floor(seconds / 60) +
              ":" +
              String(seconds % 60).padStart(2, "0")
            : "A tu ritmo"}{" "}
        · {answered} de {exam.ids.length} respondidas
      </div>
      {exam.finished && exam.mode === "diagnostico" && (
        <section className="panel">
          <h2>Tu punto de partida</h2>
          <p>{total === exam.ids.length
            ? "Reconociste los cinco fundamentos. Empezá con identidades y comprobá tus decisiones en el laboratorio."
            : "Repasá los fundamentos pendientes en las clases de AZ-900 enlazadas a cada respuesta. Después retomá el primer módulo de administración."}</p>
          <button onClick={() => go("clase/az104-01")}>Ir al primer módulo de AZ-104</button>
        </section>
      )}
      {!exam.finished && exam.mode === "validacion" && (
        <p>Tenés una sola entrega en este perfil. Podés salir y retomar antes de entregar. Es una muestra breve de cada dominio.</p>
      )}
      {exam.finished && exam.mode === "integral" && (
        <section className="panel">
          <h2>Resultado por dominio</h2>
          {newItems && (
            <p>
              <b>Primera vez en este perfil</b> · {newItems.size
                ? newHits + " aciertos de " + newItems.size
                : "Ya habías recibido todos estos casos."}
              {newItems.size < exam.ids.length && (
                <> · <b>Casos repetidos</b> · {total - newHits} aciertos de {exam.ids.length - newItems.size}</>
              )}
            </p>
          )}
          {domainScores(exam, catalog).map((s) => (
            <p key={s.title}>
              <b>{s.title}</b> · {s.hits}/{s.count} aciertos ·{" "}
              {percent(s.hits, s.count)} %
            </p>
          ))}
          <p>
            Usá los errores para elegir qué objetivos repasar. Este porcentaje
            es una medida de práctica de la academia.
          </p>
        </section>
      )}
      {paged && (
        <label className="exam-jump">
          Ir a la pregunta
          <select
            value={cursor}
            onChange={(e) => setCursor(Number(e.target.value))}
          >
            {exam.ids.map((id, i) => (
              <option key={id} value={i}>
                {i + 1} · {complete(id) ? "Respondida" : "Pendiente"}
              </option>
            ))}
          </select>
        </label>
      )}
      {visible.map((id, i) => {
        const q = catalog.questions.find((x) => x.id === id)!;
        const result = exam.results.find((r) => r.id === id);
        const given = exam.answers[id];
        const selected = (j: number) =>
          Array.isArray(given) ? given.includes(j) : given === j;
        return (
          <section className="panel exam-item" key={id}>
            <small>
              Pregunta {(paged ? cursor : i) + 1} de {exam.ids.length}
            </small>
            <h3>{q.prompt}</h3>
            {result && answerState(given, q.pick) === "omitted" && <p>Pregunta omitida</p>}
            {result && answerState(given, q.pick) === "partial" && <p>Selección incompleta</p>}
            {q.pick && (
              <p>
                Seleccioná {q.pick} opciones. En esta práctica se acredita el
                conjunto completo.
              </p>
            )}
            {q.options.map((option, j) => (
              <label
                key={option}
                className={"option " + (selected(j) ? "selected" : "")}
              >
                <input
                  type={q.pick ? "checkbox" : "radio"}
                  name={id}
                  checked={selected(j)}
                  disabled={
                    exam.finished ||
                    (!!q.pick &&
                      Array.isArray(given) &&
                      given.length >= q.pick &&
                      !selected(j))
                  }
                  onChange={(event) =>
                    send({
                      type: "answer",
                      id: exam.id,
                      value: id,
                      index: j,
                      selected: event.target.checked,
                    })
                  }
                />
                <span>
                  {option}
                  {result && (
                    <small>
                      {(result.correctOptions?.includes(j) ??
                      j === result.correct)
                        ? "Correcta · "
                        : ""}
                      {result.feedback[j]}
                    </small>
                  )}
                </span>
              </label>
            ))}
            {result && (
              <button
                onClick={() =>
                  go(
                    "clase/" +
                      q.lesson +
                      (q.objective ? "/" + q.objective : ""),
                  )
                }
              >
                <BookOpen size={15} /> Revisar la clase
              </button>
            )}
          </section>
        );
      })}
      {!exam.finished ? (
        <div className="actions">
          {paged && (
            <>
              <button
                disabled={cursor === 0}
                onClick={() => setCursor(cursor - 1)}
              >
                Anterior
              </button>
              <button
                disabled={cursor === exam.ids.length - 1}
                onClick={() => setCursor(cursor + 1)}
              >
                Siguiente pregunta
              </button>
            </>
          )}
          <button
            className="primary"
            onClick={() =>
              answered < exam.ids.length && !confirm
                ? setConfirm(true)
                : send({ type: "submit", id: exam.id })
            }
          >
            {confirm
              ? "Entregar con preguntas sin responder"
              : "Entregar evaluación"}
          </button>
        </div>
      ) : (
        <button className="primary" onClick={() => go("progreso")}>
          Ver mi progreso <ArrowRight size={16} />
        </button>
      )}
    </>
  );
}
export function recommendation(p: Profile, c: Catalog) {
  const latest = p.exams.findLast((e) => e.finished);
  if (latest) {
    const byId = new Map(c.questions.map((q) => [q.id, q]));
    const missed = latest.results.filter((r) => !r.hit);
    const state = (id: string) => answerState(latest.answers[id], byId.get(id)?.pick);
    const review = missed.find((r) => state(r.id) === "complete") ??
      missed.find((r) => state(r.id) === "partial") ?? missed[0];
    const q = review && byId.get(review.id);
    if (q) {
      const message = {
        complete: "En tu última evaluación quedó una respuesta por revisar.",
        partial: "En tu última evaluación quedó una selección múltiple incompleta.",
        omitted: "En tu última evaluación quedó una pregunta sin responder. Podés practicar ese objetivo.",
      };
      return {
        text: message[state(q.id)],
        title: c.lessons.find((l) => l.id === q.lesson)!.title,
        page: "clase/" + q.lesson + (q.objective ? "/" + q.objective : ""),
      };
    }
  }
  const exercise = p.exercises?.findLast((a) => !a.done);
  if (exercise)
    return {
      text: "Quedan sondas por comprobar en tu ensayo.",
      title: c.exercises.find((x) => x.lesson === exercise.lesson)!.title,
      page: "clase/" + exercise.lesson + "/diagnostico",
    };
  const active = p.attempts.findLast(
    (a) =>
      !a.done && a === p.attempts.findLast((t) => t.scenario === a.scenario),
  );
  if (active)
    return {
      text: "Tenés una práctica abierta con el estado guardado.",
      title: c.labs.find((l) => l.id === active.scenario)!.title,
      page: "lab/" + active.scenario,
    };
  const unread = c.lessons.find((l) => !p.read.includes(l.id));
  if (unread)
    return {
      text: "Esta es la siguiente clase pendiente en el recorrido inicial.",
      title: unread.title,
      page: "clase/" + unread.id,
    };
  const remaining = c.labs.find(
    (l) => !p.attempts.some((a) => a.scenario === l.id && a.done),
  );
  return remaining
    ? {
        text: "Aplicá lo aprendido y comprobá tu solución en el simulador.",
        title: remaining.title,
        page: "labs",
      }
    : {
        text: "Contrastá la práctica con una nueva evaluación del módulo.",
        title: "Evaluaciones del módulo",
        page: "evaluaciones",
      };
}
export function Progress({ p, c, children }: { p: Profile; c: Catalog; children?: React.ReactNode }) {
  const next = recommendation(p, c);
  const evidence = lessonEvidence(p.exams, c.questions);
  return (
    <>
      <div className="kicker">Estudiante local</div>
      <h1>Mi progreso</h1>
      <p className="lead">Tu historial de lectura, práctica y evaluación.</p>
      {children}
      <div className="metrics">
        {[
          [p.read.length + "/" + c.lessons.length, "Clases completadas"],
          [
            new Set(p.attempts.filter((a) => a.done).map((a) => a.scenario))
              .size +
              new Set(p.exercises?.filter((a) => a.done).map((a) => a.lesson))
                .size +
              "/" +
              (c.labs.length + c.exercises.length),
            "Laboratorios resueltos",
          ],
          [p.exams.filter((e) => e.finished).length, "Evaluaciones entregadas"],
        ].map(([n, t]) => (
          <div className="panel" key={t}>
            <strong>{n}</strong>
            <small>{t}</small>
          </div>
        ))}
      </div>
      <div className="panel recommend">
        <small>Plan de estudio</small>
        <h2>{next.title}</h2>
        <p>{next.text}</p>
        <button className="primary" onClick={() => go(next.page)}>
          Continuar <ArrowRight size={16} />
        </button>
      </div>
      <h2>Evidencia por habilidad</h2>
      <div className="panel">
        {c.lessons.map((l) => {
          const { complete, hits, omitted, partial } = evidence.get(l.id) ??
            { complete: 0, hits: 0, omitted: 0, partial: 0 };
          const decisions = c.cases.filter((task) => task.lesson === l.id);
          const topics = l.unit?.sections.map((s) => s.id) ?? [l.id];
          const checks = topics.map((key) => p.pageChecks?.[key]?.result).filter((r) => !!r);
          const solved = decisions.filter((task) => p.decisions?.[task.id]?.ok);
          return (
            <div className="data-row" key={l.id}>
              <span>
                <b>{l.title}</b>
                <small>
                  {l.track} · {l.objective}
                </small>
              </span>
              <span>
                {complete < 2
                  ? "Evidencia insuficiente"
                  : percent(hits, complete) >= 75
                    ? "Fortaleza observada"
                    : "Conviene repasar"}
                <small>
                  {hits} {hits === 1 ? "acierto" : "aciertos"} en {complete} {complete === 1 ? "respuesta completa" : "respuestas completas"}
                </small>
                {partial > 0 && <small>{partial} {partial === 1 ? "selección incompleta" : "selecciones incompletas"}</small>}
                {omitted > 0 && <small>{omitted} {omitted === 1 ? "pregunta omitida" : "preguntas omitidas"}</small>}
                {checks.length > 0 && (
                  <small>Lectura: {checks.length}/{topics.length} comprobaciones respondidas · {checks.filter((r) => r.selected === r.correct).length} aciertos</small>
                )}
                {p.workshops?.[l.id] && (
                  <small>
                    Taller{" "}
                    {p.workshops[l.id].checks.every(Boolean)
                      ? "resuelto"
                      : "en revisión"}{" "}
                    ·{" "}
                    {p.workshops[l.id].guided
                      ? "con orientación"
                      : "sin orientación"}
                  </small>
                )}
                {decisions.length > 0 && (
                  <small>
                    {solved.length} de {decisions.length} decisiones prácticas
                    resueltas
                  </small>
                )}
              </span>
            </div>
          );
        })}
      </div>
      <h2>Historial de prácticas</h2>
      <div className="panel">
        {p.exercises
          ?.slice()
          .reverse()
          .map((a) => {
            const exercise = c.exercises.find((x) => x.lesson === a.lesson)!;
            return (
              <div className="data-row" key={a.id}>
                <b>{exercise.title}</b>
                <span>
                  {a.done ? "Resuelto" : "En curso"} ·{" "}
                  {Object.values(a.observations).filter((o) => o.ok).length}/
                  {exercise.probes.length} sondas verificadas
                </span>
              </div>
            );
          })}
        {p.attempts.length
          ? p.attempts
              .slice()
              .reverse()
              .map((a) => (
                <div className="data-row" key={a.id}>
                  <b>{c.labs.find((l) => l.id === a.scenario)!.title}</b>
                  <span>
                    {a.done ? "Resuelto" : "En curso"} · {a.hints} pistas
                  </span>
                </div>
              ))
          : !p.exercises?.length && (
              <p>Tu primer intento aparecerá aquí al abrir un laboratorio.</p>
            )}
      </div>
    </>
  );
}
export function Assessments({
  p,
  send,
  catalog,
}: {
  p: Profile;
  send: Send;
  catalog: Catalog;
}) {
  const start = async (track: Track, mode: string) => {
    const state = await send({ type: "exam", value: track, mode });
    const e = state?.exams.findLast(
      (e) => e.track === track && e.mode === mode && !e.finished,
    );
    if (e) go("intento/" + e.id);
  };
  return (
    <>
      <div className="kicker">Evaluación del aprendizaje</div>
      <h1>Evaluaciones</h1>
      <p className="lead">
        Elegí una certificación para evaluar un módulo o rendir un simulacro de
        todos sus dominios.
      </p>
      <div className="course-grid">
        {(["AZ-900", "AZ-104"] as const).map((t) => (
          <section className="panel" key={t}>
            <div className="tag">{t}</div>
            <h2>{t === "AZ-900" ? "Fundamentos" : "Administración"}</h2>
            <>
              <p>
                Simulacro integral de 40 preguntas en {courseInfo[t].minutes}{" "}
                minutos. Se priorizan las preguntas que todavía no recibiste,
                manteniendo la proporción de cada dominio.
              </p>
              <div className="actions">
                <button onClick={() => go("ruta/" + t)}>Elegir módulo</button>
                <button
                  className="primary"
                  onClick={() => startCourse(send, t)}
                >
                  Abrir simulacro integral
                </button>
              </div>
            </>
            {t === "AZ-104" && (
              <details>
                <summary>Repasar las clases introductorias</summary>
                <p>
                  La prueba de módulo incluye tres preguntas. El miniensayo
                  incluye cuatro y dura cinco minutos.
                </p>
                <div className="actions">
                  <button onClick={() => start(t, "modulo")}>
                    Prueba de módulo
                  </button>
                  <button
                    className="primary"
                    onClick={() => start(t, "ensayo")}
                  >
                    Miniensayo
                  </button>
                </div>
              </details>
            )}
          </section>
        ))}
      </div>
      <h2>Mis intentos</h2>
      <div className="panel">
        {p.exams.length ? (
          p.exams
            .slice()
            .reverse()
            .map((e) => (
              <div className="data-row" key={e.id}>
                <span>
                  <b>
                    {e.track} · {examTitle(e)}
                    {e.lesson
                      ? " · " +
                        catalog.lessons.find((l) => l.id === e.lesson)?.title
                      : ""}
                  </b>
                  <small>{e.finished ? "Entregado" : "En curso"}</small>
                </span>
                <button onClick={() => go("intento/" + e.id)}>
                  {e.finished ? "Resultados" : "Reanudar"}
                </button>
              </div>
            ))
        ) : (
          <p>Al comenzar una evaluación, podrás retomarla desde aquí.</p>
        )}
      </div>
    </>
  );
}
