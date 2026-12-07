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
export function ExamView({
  exam,
  catalog,
  send,
}: {
  exam: Exam;
  catalog: Catalog;
  send: Send;
}) {
  const [now, setTime] = useState(Date.now()),
    [confirm, setConfirm] = useState(false);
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
  return (
    <>
      <div className="kicker">
        <ClipboardCheck size={16} />
        {exam.track} · Evaluación
      </div>
      <h1>
        {exam.finished
          ? "Resultados del intento"
          : exam.mode === "ensayo"
            ? "Miniensayo cronometrado"
            : "Prueba de módulo"}
      </h1>
      <p className="lead">
        {exam.finished
          ? total +
            " de " +
            exam.ids.length +
            " respuestas correctas. Revisá cada explicación y retomá la clase asociada."
          : "Cobertura del módulo inicial. Tus respuestas se guardan al seleccionarlas."}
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
        · {Object.keys(exam.answers).length} de {exam.ids.length} respondidas
      </div>
      {exam.ids.map((id, i) => {
        const q = catalog.questions.find((x) => x.id === id)!;
        const result = exam.results.find((r) => r.id === id);
        return (
          <section className="panel exam-item" key={id}>
            <small>
              Pregunta {i + 1} de {exam.ids.length}
            </small>
            <h3>{q.prompt}</h3>
            {q.options.map((option, j) => (
              <label
                key={option}
                className={
                  "option " + (exam.answers[id] === j ? "selected" : "")
                }
              >
                <input
                  type="radio"
                  name={id}
                  checked={exam.answers[id] === j}
                  disabled={exam.finished}
                  onChange={() =>
                    send({ type: "answer", id: exam.id, value: id, index: j })
                  }
                />
                <span>
                  {option}
                  {result && (
                    <small>
                      {j === result.correct ? "Correcta · " : ""}
                      {result.feedback[j]}
                    </small>
                  )}
                </span>
              </label>
            ))}
            {result && (
              <button onClick={() => go("clase/" + q.lesson)}>
                <BookOpen size={15} /> Revisar la clase
              </button>
            )}
          </section>
        );
      })}
      {!exam.finished ? (
        <div className="actions">
          <button
            className="primary"
            onClick={() =>
              Object.keys(exam.answers).length < exam.ids.length && !confirm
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
  const missed = latest?.results.find((r) => !r.hit);
  if (missed) {
    const q = c.questions.find((x) => x.id === missed.id)!;
    return {
      text: "En tu última evaluación quedó una respuesta por revisar.",
      title: c.lessons.find((l) => l.id === q.lesson)!.title,
      page: "clase/" + q.lesson,
    };
  }
  const active = p.attempts.findLast(
    (a) => !a.done && a === p.attempts.findLast((t) => t.scenario === a.scenario),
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
export function Progress({ p, c }: { p: Profile; c: Catalog }) {
  const next = recommendation(p, c);
  return (
    <>
      <div className="kicker">Estudiante local</div>
      <h1>Mi progreso</h1>
      <p className="lead">Tu historial de lectura, práctica y evaluación.</p>
      <div className="metrics">
        {[
          [p.read.length + "/" + c.lessons.length, "Clases completadas"],
          [
            new Set(p.attempts.filter((a) => a.done).map((a) => a.scenario))
              .size + "/" + c.labs.length,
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
          const results = p.exams
            .flatMap((e) => e.results)
            .filter(
              (r) => c.questions.find((q) => q.id === r.id)?.lesson === l.id,
            );
          const hits = results.filter((r) => r.hit).length;
          const decisions = c.cases.filter((task) => task.lesson === l.id);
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
                {results.length < 2
                  ? "Evidencia insuficiente"
                  : percent(hits, results.length) >= 75
                    ? "Fortaleza observada"
                    : "Conviene repasar"}
                <small>
                  {hits} aciertos en {results.length} respuestas
                </small>
                {decisions.length > 0 && (
                  <small>{solved.length} de {decisions.length} decisiones prácticas resueltas</small>
                )}
              </span>
            </div>
          );
        })}
      </div>
      <h2>Historial de prácticas</h2>
      <div className="panel">
        {p.attempts.length ? (
          p.attempts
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
        ) : (
          <p>Tu primer intento aparecerá aquí al abrir un laboratorio.</p>
        )}
      </div>
    </>
  );
}
export function Assessments({ p, send }: { p: Profile; send: Send }) {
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
        Practicá con preguntas originales sobre las clases del módulo inicial.
      </p>
      <div className="course-grid">
        {(["AZ-900", "AZ-104"] as const).map((t) => (
          <section className="panel" key={t}>
            <div className="tag">{t}</div>
            <h2>{t === "AZ-900" ? "Fundamentos" : "Administración"}</h2>
            <p>
              La prueba de módulo incluye tres preguntas. El miniensayo incluye
              cuatro y dura cinco minutos.
            </p>
            <div className="actions">
              <button onClick={() => start(t, "modulo")}>
                Prueba de módulo
              </button>
              <button className="primary" onClick={() => start(t, "ensayo")}>
                Miniensayo
              </button>
            </div>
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
                    {e.track} ·{" "}
                    {e.mode === "modulo" ? "Prueba de módulo" : "Miniensayo"}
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
