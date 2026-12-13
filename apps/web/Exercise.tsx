import React, { useState } from "react";
import type { Exercise, ExerciseAttempt } from "../../packages/model";
import type { Send } from "./ui";

export function OperationsLab({
  exercise,
  attempt,
  send,
}: {
  exercise: Exercise;
  attempt?: ExerciseAttempt;
  send: Send;
}) {
  const [draft, setDraft] = useState(attempt?.values ?? []);
  const [busy, setBusy] = useState(false);
  const dirty = attempt && draft.some((v, i) => attempt.values[i] !== v);
  const diagnosis = exercise.diagnosis;
  const needsDiagnosis = diagnosis !== undefined && !attempt?.diagnosed;
  const perform = async (
    type: "exerciseApply" | "exerciseProbe" | "exerciseStart",
    index?: number,
  ) => {
    setBusy(true);
    try {
      await send({
        type,
        value: exercise.lesson,
        id: attempt?.id,
        values: type === "exerciseApply" ? draft : undefined,
        index,
      });
    } finally {
      setBusy(false);
    }
  };
  return (
    <section id="tema-diagnostico" className="panel curriculum-domain">
      <small>Laboratorio de diagnóstico local</small>
      <h2>{exercise.title}</h2>
      <p>{exercise.brief}</p>
      {attempt ? (
        <>
          {needsDiagnosis && (
            <div className="actions">
              <button className="primary" disabled={busy} onClick={() => perform("exerciseProbe", diagnosis)}>
                Diagnóstico inicial · {exercise.probes[diagnosis]}
              </button>
            </div>
          )}
          {attempt.diagnosed && !attempt.done && <p role="status">Incidente reproducido. Aplicá la corrección y repetí todas las pruebas.</p>}
          <div className="workshop-fields">
            {exercise.fields.map((f, i) => (
              <label key={f.label}>
                {f.label}
                <select
                  disabled={busy || attempt.done || needsDiagnosis}
                  value={draft[i]}
                  onChange={(e) =>
                    setDraft(
                      draft.map((v, j) =>
                        i === j ? Number(e.target.value) : v,
                      ),
                    )
                  }
                >
                  {f.options.map((o, j) => (
                    <option key={o} value={j}>
                      {o}
                    </option>
                  ))}
                </select>
              </label>
            ))}
          </div>
          {!attempt.done && (
            <button
              disabled={busy || !dirty || needsDiagnosis}
              onClick={() => perform("exerciseApply")}
            >
              Aplicar configuración
            </button>
          )}
          <h3>Comprobación del servicio</h3>
          <p>
            Ejecutá las sondas sobre el estado aplicado. Un cambio invalida las
            observaciones anteriores.
          </p>
          {exercise.probes.map((label, i) => (
            <div className="data-row" key={label}>
              <span>
                {label}
                <small aria-live="polite">
                  {attempt.observations[i]
                    ? (attempt.observations[i].ok ? "Cumple" : "Revisar") +
                      " · " +
                      attempt.observations[i].result
                    : "Sin comprobar"}
                </small>
              </span>
              <button
                aria-label={"Probar: " + label}
                disabled={busy || dirty || attempt.done || needsDiagnosis}
                onClick={() => perform("exerciseProbe", i)}
              >
                Probar
              </button>
            </div>
          ))}
          {attempt.done && (
            <>
              <p role="status">
                <b>Servicio validado con todas las sondas.</b>
              </p>
              <button disabled={busy} onClick={() => perform("exerciseStart")}>
                Nuevo ensayo
              </button>
            </>
          )}
        </>
      ) : (
        <button
          className="primary"
          disabled={busy}
          onClick={() => perform("exerciseStart")}
        >
          Iniciar diagnóstico
        </button>
      )}
    </section>
  );
}
