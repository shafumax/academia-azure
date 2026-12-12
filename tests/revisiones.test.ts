import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import archive from "../content/es/historico/redes-v3.json" with { type: "json" };
import { catalog, change, expire } from "../packages/learning/learning.ts";
import { courses } from "../packages/learning/courses.ts";
import { emptyProfile, type Exam } from "../packages/model.ts";

test("la longitud de las opciones no resuelve la mayoría del dominio de redes", () => {
  const course = courses["AZ-104"];
  const pool = course.finalPools[3];
  const bank = new Map(
    [...course.questions, ...course.multiple].map((q) => [q.id, q]),
  );
  function hits(ids: string[]) {
    return ids.filter((id) => {
      const q = bank.get(id)!;
      const correct =
        "correctOptions" in q && q.correctOptions
          ? q.correctOptions
          : [q.answer];
      const ranked = q.options
        .map((option, index) => ({ index, size: option.length }))
        .sort((a, b) => b.size - a.size)
        .slice(0, correct.length);
      return correct.every((i) => ranked.some((o) => o.index === i));
    }).length;
  }
  const expected =
    (6 * hits(pool.single)) / pool.single.length +
    (2 * hits(pool.multiple)) / pool.multiple.length;
  assert.ok(
    expected < 4,
    "Revisar las alternativas que se pueden reconocer solo por su longitud",
  );
});

test("un simulacro iniciado en la revisión 3 conserva sus opciones, plazo, corrección y enlaces", () => {
  const digest = createHash("sha256")
    .update(JSON.stringify(archive))
    .digest("hex");
  assert.equal(
    digest,
    "4eba45cb10badd88cbd0ea6612365c4b78e220f021cfb70e5f4493b1dcd5d1e2",
  );
  const profile = emptyProfile();
  const ids = archive.map((q) => q.id);
  const exam: Exam = {
    id: "anterior",
    contentVersion: 3,
    track: "AZ-104",
    mode: "integral",
    ids,
    answers: {},
    deadline: 1000,
    finished: false,
    results: [],
  };
  profile.exams.push(exam);
  change(profile, { type: "exam", mode: "integral", value: "AZ-104" }, 500);
  assert.equal(profile.exams.length, 1);
  assert.equal(exam.deadline, 1000);
  for (const old of archive) {
    const q = catalog.questions.find((item) => item.id === old.id)!;
    assert.equal(q.prompt, old.prompt);
    assert.deepEqual(q.options, old.options);
    assert.equal(q.objective, old.objective);
    for (const index of old.correctOptions ?? [old.answer])
      change(
        profile,
        { type: "answer", id: exam.id, value: old.id, index, selected: true },
        600,
      );
  }
  assert.ok(expire(profile, 1000));
  assert.ok(exam.results.every((r) => r.hit));
  assert.deepEqual(
    exam.results.map((r) => r.feedback),
    archive.map((q) => q.feedback),
  );
  const pool = courses["AZ-104"].finalPools[3];
  assert.equal(pool.single.length, 13);
  assert.equal(pool.multiple.length, 3);
  assert.ok(
    [...pool.single, ...pool.multiple].every((id) => !ids.includes(id)),
  );
  change(profile, { type: "exam", mode: "integral", value: "AZ-104" }, 1100);
  const fresh = profile.exams.at(-1)!;
  assert.equal(fresh.contentVersion, catalog.version);
  assert.equal(
    fresh.ids.filter((id) => [...pool.single, ...pool.multiple].includes(id))
      .length,
    8,
  );
  assert.ok(fresh.ids.every((id) => !ids.includes(id)));
});
