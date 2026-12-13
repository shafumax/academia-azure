import React from "react";
import type { Profile, Question } from "../../packages/model";
import type { Send } from "./ui";

export function PageCheck({ topic, questions, profile, send }: {
  topic: string;
  questions: Question[];
  profile: Profile;
  send: Send;
}) {
  const check = profile.pageChecks?.[topic];
  const question = check && questions.find((q) => q.id === check.questionId);
  const result = check?.result;
  return (
    <div className="page-check">
      <h3>Comprobá lo aprendido</h3>
      {question ? (
        <>
          <p>{question.prompt}</p>
          <div className="actions">
            {question.options.map((option, index) => (
              <button key={option} disabled={!!result}
                aria-pressed={result?.selected === index}
                onClick={() => send({ type: "pageCheck", id: topic, value: question.id, index })}>
                {option}
              </button>
            ))}
          </div>
          <div role="status">
            {result && (
              <p><b>{result.selected === result.correct ? "Respuesta correcta." : "Para repasar."}</b>{" "}
                {result.feedback[result.selected]}
                {result.selected !== result.correct && <> Respuesta correcta: <b>{question.options[result.correct]}</b>. {result.feedback[result.correct]}</>}
              </p>
            )}
          </div>
          {result && (
            <details>
              <summary>Explicación de cada opción</summary>
              <ul>{question.options.map((option, i) => <li key={option}><b>{option}.</b> {result.feedback[i]}</li>)}</ul>
            </details>
          )}
        </>
      ) : (
        <button onClick={() => send({ type: "pageCheck", id: topic })}>Abrir pregunta de lectura</button>
      )}
    </div>
  );
}
