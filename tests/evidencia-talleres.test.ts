import test from "node:test";
import assert from "node:assert/strict";
import { emptyProfile } from "../packages/model.ts";
import { catalog, change, expire } from "../packages/learning/learning.ts";
import { courses } from "../packages/learning/courses.ts";
import { lessonEvidence } from "../packages/learning/evidence.ts";

test("el diagnóstico distingue omisiones, selecciones parciales y respuestas completas al vencer", () => {
  const p = emptyProfile();
  change(p, { type: "exam", value: "AZ-900", mode: "integral" }, 100);
  const exam = p.exams[0];
  const multiple = courses["AZ-900"].multiple.filter((q) => exam.ids.includes(q.id));
  const [partial, complete] = multiple;
  for (const [q, options] of [
    [partial, partial.correctOptions!.slice(0, 1)],
    [complete, complete.correctOptions!],
  ] as const) {
    for (const index of options)
      change(p, { type: "answer", id: exam.id, value: q.id, selected: true, index }, 101);
  }
  const simple = exam.ids.find((id) => id.startsWith("exam-"))!;
  change(p, { type: "answer", id: exam.id, value: simple, index: 0 }, 102);
  assert.equal(lessonEvidence(p.exams, catalog.questions).size, 0);
  assert.ok(expire(p, exam.deadline!));
  assert.equal(exam.results.length, 40);
  const counts = [...lessonEvidence(p.exams, catalog.questions).values()];
  const sum = (key: keyof typeof counts[number]) => counts.reduce((n, c) => n + c[key], 0);
  assert.equal(sum("partial"), 1);
  assert.equal(sum("complete"), 2);
  assert.equal(sum("omitted"), 37);
  assert.equal(sum("hits"), exam.results.filter((r) => r.hit).length);
});

for (const track of ["AZ-900", "AZ-104"] as const)
test(track + " · un taller nuevo mantiene orden, selecciones y orientación tras reabrirse", (t) => {
  t.mock.method(Math, "random", () => 0);
  const p = emptyProfile();
  const w = courses[track].workshops[5];
  const id = w.lesson;
  change(p, { type: "open", id });
  const draft = p.workshopDrafts![id];
  for (const [i, field] of w.fields.entries()) {
    const original = field.options.map((_, index) => index);
    assert.notDeepEqual(draft.order[i], original);
    assert.deepEqual(draft.order[i].toSorted((a, b) => a - b), original);
  }
  change(p, { type: "workshopEdit", id, index: 0, optionIndex: w.fields[0].answer });
  change(p, { type: "workshopEdit", id, guided: true });
  const reopened = structuredClone(p);
  change(reopened, { type: "open", id });
  assert.deepEqual(reopened.workshopDrafts![id], draft);
  assert.deepEqual(Object.keys(reopened.workshops ?? {}), []);
  assert.throws(() => change(reopened, { type: "workshop", id }));
  for (const [index, field] of w.fields.entries())
    change(reopened, { type: "workshopEdit", id, index, optionIndex: field.answer });
  change(reopened, { type: "workshop", id });
  assert.ok(reopened.workshops![id].checks.every(Boolean));
  assert.equal(reopened.workshops![id].guided, true);
  change(reopened, { type: "workshopEdit", id, index: 0, optionIndex: -1 });
  assert.equal(reopened.workshops![id].values[0], w.fields[0].answer);
});

test("un taller histórico conserva opciones, valores y devolución", () => {
  const p = emptyProfile();
  const w = courses["AZ-900"].workshops[5];
  const id = w.lesson;
  change(p, { type: "workshop", id, values: w.fields.map((f) => f.answer), guided: true });
  const result = structuredClone(p.workshops![id]);
  change(p, { type: "open", id });
  assert.deepEqual(p.workshopDrafts![id].order, w.fields.map((f) => f.options.map((_, i) => i)));
  assert.deepEqual(p.workshopDrafts![id].values, result.values);
  assert.deepEqual(p.workshops![id], result);
});
