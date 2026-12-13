import { strict as assert } from "node:assert";
import test from "node:test";
import { catalog, change } from "../packages/learning/learning.ts";
import { emptyProfile, type Exam } from "../packages/model.ts";

test("dos perfiles pueden recibir casos diferentes con el mismo objetivo y conservarlos al reabrir", (t) => {
  const topic = "104.11.01";
  let draw = 0;
  t.mock.method(Math, "random", () => draw);
  const variants = [0, 0.99].map((value) => {
    draw = value;
    const p = emptyProfile();
    change(p, { type: "pageCheck", id: topic });
    const check = p.pageChecks![topic];
    assert.equal(check.result, undefined);
    assert.throws(() => change(p, { type: "pageCheck", id: topic, value: "otra", index: 0 }));
    change(p, { type: "pageCheck", id: topic, value: check.questionId, index: 0 });
    change(p, { type: "pageCheck", id: topic, value: check.questionId, index: 1 });
    assert.equal(check.result!.selected, 0);
    assert.ok(check.result!.feedback.every(Boolean));
    const restored = structuredClone(p);
    change(restored, { type: "pageCheck", id: topic });
    assert.deepEqual(restored.pageChecks, p.pageChecks);
    const action = { type: "exam", mode: "unidad", id: "az104-11", value: "AZ-104" } as const;
    change(restored, action);
    const final = restored.exams[0];
    assert.ok(!final.ids.includes(check.questionId));
    change(restored, action);
    assert.equal(restored.exams.length, 1);
    return final.ids.find((id) => catalog.questions.find((q) => q.id === id)?.objective === topic);
  });
  assert.ok(variants.every(Boolean));
  assert.notEqual(variants[0], variants[1]);
});

test("las cuatro páginas introductorias tienen comprobación y final distintos, incluso si se abre primero el final", () => {
  for (const lesson of catalog.lessons.filter((l) => !l.unit)) {
    const p = emptyProfile();
    change(p, { type: "exam", mode: "unidad", value: lesson.track, id: lesson.id });
    change(p, { type: "pageCheck", id: lesson.id });
    const e = p.exams[0];
    const check = p.pageChecks![lesson.id];
    assert.equal(e.ids.length, 1);
    assert.notEqual(e.ids[0], check.questionId);
    assert.ok([e.ids[0], check.questionId].every((id) => catalog.questions.find((q) => q.id === id)?.lesson === lesson.id));
  }
});

test("un final de revisión 7 conserva preguntas, respuesta y corrección al abrir la nueva comprobación", () => {
  const p = emptyProfile();
  const old: Exam = {
    id: "guardado", contentVersion: 7, mode: "unidad", track: "AZ-900", lesson: "az900-06",
    ids: ["quiz-900.06.01"], answers: { "quiz-900.06.01": 0 }, deadline: null, results: [], finished: false,
  };
  p.exams.push(structuredClone(old));
  change(p, { type: "pageCheck", id: "900.06.01" });
  assert.notEqual(p.pageChecks!["900.06.01"].questionId, old.ids[0]);
  change(p, { type: "exam", mode: "unidad", value: old.track, id: old.lesson });
  assert.deepEqual(p.exams, [old]);
  change(p, { type: "submit", id: old.id });
  assert.ok(p.exams[0].results[0].hit);
});
