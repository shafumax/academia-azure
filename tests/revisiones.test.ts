import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import archive from "../content/es/historico/redes-v3.json" with { type: "json" };
import identityArchive from "../content/es/historico/identidad-gobernanza-v4.json" with { type: "json" };
import computeArchive from "../content/es/historico/computo-v5.json" with { type: "json" };
import { courseInfo } from "../packages/courses.ts";
import { catalog, change, expire } from "../packages/learning/learning.ts";
import { courses } from "../packages/learning/courses.ts";
import { emptyProfile, type Exam } from "../packages/model.ts";

test("elegir por longitud no resuelve la mayoría en los dominios revisados", () => {
  const course = courses["AZ-104"];
  const bank = new Map(
    [...course.questions, ...course.multiple].map((q) => [q.id, q]),
  );
  function hits(ids: string[], direction: number) {
    return ids.filter((id) => {
      const q = bank.get(id)!;
      const correct =
        "correctOptions" in q && q.correctOptions
          ? q.correctOptions
          : [q.answer];
      const ranked = q.options
        .map((option, index) => ({ index, size: option.length }))
        .sort((a, b) => direction * (b.size - a.size))
        .slice(0, correct.length);
      return correct.every((i) => ranked.some((o) => o.index === i));
    }).length;
  }
  for (const domain of [0, 2, 3]) {
    const pool = course.finalPools[domain];
    const count = courseInfo["AZ-104"].distribution[domain];
    for (const direction of [1, -1]) {
      const expected =
        ((count - 2) * hits(pool.single, direction)) / pool.single.length +
        (2 * hits(pool.multiple, direction)) / pool.multiple.length;
      assert.ok(expected < count / 2, `Revisar longitudes del dominio ${domain + 1}`);
    }
  }
});

for (const [version, historical, domain, singles, hash] of [
  [3, archive, 3, 13, "4eba45cb10badd88cbd0ea6612365c4b78e220f021cfb70e5f4493b1dcd5d1e2"],
  [4, identityArchive, 0, 15, "3d109303f0a492f4ea27c0d2f5803caac8521bde0d01b83081ee894c8fd7d395"],
  [5, computeArchive, 2, 24, "2c4be5923c0eaaff303093cc768f53de3f10414c03cfea045794f5b5c3954c95"],
] as const) {
  test(`un simulacro de revisión ${version} conserva sus opciones, plazo, corrección y enlaces`, () => {
    const digest = createHash("sha256")
      .update(JSON.stringify(historical))
      .digest("hex");
    assert.equal(digest, hash);
    const profile = emptyProfile();
    const ids = historical.map((q) => q.id);
    const exam: Exam = {
      id: "anterior",
      contentVersion: version,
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
    for (const old of historical) {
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
      historical.map((q) => q.feedback),
    );
    const pool = courses["AZ-104"].finalPools[domain];
    assert.equal(pool.single.length, singles);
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
      courseInfo["AZ-104"].distribution[domain],
    );
    assert.ok(fresh.ids.every((id) => !ids.includes(id)));
  });
}
