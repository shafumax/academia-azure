import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import archive from "../content/es/historico/redes-v3.json" with { type: "json" };
import identityArchive from "../content/es/historico/identidad-gobernanza-v4.json" with { type: "json" };
import computeArchive from "../content/es/historico/computo-v5.json" with { type: "json" };
import storageArchive from "../content/es/historico/almacenamiento-v6.json" with { type: "json" };
import monitoringArchive from "../content/es/historico/supervision-v6.json" with { type: "json" };
import fundamentalsArchive from "../content/es/historico/az900-v8.json" with { type: "json" };
import { courseInfo } from "../packages/courses.ts";
import { catalog, change, expire } from "../packages/learning/learning.ts";
import { courses } from "../packages/learning/courses.ts";
import { emptyProfile, type Exam } from "../packages/model.ts";

for (const track of ["AZ-900", "AZ-104"] as const) {
  test(track + " · el simulacro corrige omisiones, selecciones parciales y cada combinación", (t) => {
    const course = courses[track];
    const bank = [...course.questions, ...course.multiple];
    let combinations = 0;
    for (const { single, multiple } of course.finalPools) {
      for (const id of [...single, ...multiple]) {
        const q = bank.find((item) => item.id === id)!;
        const correct = "correctOptions" in q && q.correctOptions ? q.correctOptions : [q.answer];
        const combinationsForItem: number[][] = [[]];
        for (let i = 0; i < q.options.length; i++) {
          combinationsForItem.push([i]);
          if (multiple.includes(id)) {
            for (let j = 0; j < i; j++) combinationsForItem.push([i, j]);
          }
        }
        let accepted = 0;
        for (const chosen of combinationsForItem) {
          const p = emptyProfile();
          const e: Exam = {
            id: "control", mode: "integral", track, contentVersion: catalog.version,
            ids: [id], answers: {}, results: [], finished: false, deadline: null,
          };
          p.exams.push(e);
          for (const index of chosen) {
            change(p, { type: "answer", id: e.id, value: id, index, selected: true });
          }
          change(p, { type: "submit", id: e.id });
          const [result] = e.results;
          assert.equal(result.hit, chosen.length === correct.length && chosen.every((i) => correct.includes(i)), id);
          assert.deepEqual(result.feedback, q.feedback);
          if (result.hit) accepted++;
          combinations++;
        }
        assert.equal(accepted, 1, id);
      }
    }
    t.diagnostic(combinations + " combinaciones comprobadas");
  });

  test(track + " · longitud y posiciones extremas no resuelven la mayoría en ningún dominio", () => {
    const course = courses[track];
    const bank = new Map(
      [...course.questions, ...course.multiple].map((q) => [q.id, q]),
    );
    function hits(ids: string[], strategy: "largas" | "cortas" | "primeras" | "últimas") {
      return ids.filter((id) => {
        const q = bank.get(id)!;
        const correct =
          "correctOptions" in q && q.correctOptions
            ? q.correctOptions
            : [q.answer];
        const order = q.options.map((_, index) => index);
        if (strategy === "largas") order.sort((a, b) => q.options[b].length - q.options[a].length);
        if (strategy === "cortas") order.sort((a, b) => q.options[a].length - q.options[b].length);
        if (strategy === "últimas") order.reverse();
        const chosen = order.slice(0, correct.length);
        return correct.every((i) => chosen.includes(i));
      }).length;
    }
    for (const [domain, pool] of course.finalPools.entries()) {
      const count = courseInfo[track].distribution[domain];
      for (const strategy of ["largas", "cortas", "primeras", "últimas"] as const) {
        const expected =
          ((count - 2) * hits(pool.single, strategy)) / pool.single.length +
          (2 * hits(pool.multiple, strategy)) / pool.multiple.length;
        assert.ok(expected < count / 2, `Revisar opciones ${strategy} del dominio ${domain + 1}`);
      }
    }
  });

  test(track + " · cada tipo y dominio agota los inéditos antes de repetir", () => {
    const p = emptyProfile();
    const seen = new Set<string>();
    for (let i = 0; i < 4; i++) {
      change(p, { type: "exam", value: track, mode: "integral" });
      const e = p.exams.at(-1)!;
      assert.deepEqual(e.firstSeen, e.ids.filter((id) => !seen.has(id)));
      for (const [index, pool] of courses[track].finalPools.entries()) {
        for (const group of [pool.multiple, pool.single]) {
          const quota = group === pool.multiple ? 2 : courseInfo[track].distribution[index] - 2;
          assert.equal(e.firstSeen!.filter((id) => group.includes(id)).length,
            Math.min(quota, group.filter((id) => !seen.has(id)).length));
        }
      }
      e.ids.forEach((id) => seen.add(id));
      change(p, { type: "submit", id: e.id });
    }
  });
}

test("AZ-900 conserva las 69 preguntas de la revisión 8 para intentos abiertos", () => {
  assert.equal(createHash("sha256").update(JSON.stringify(fundamentalsArchive)).digest("hex"),
    "077d9c92af106d954189186b86d738a68a55c2907de17dccce014b7799f7a91f");
  const p = emptyProfile();
  const ids = fundamentalsArchive.map((q) => q.id);
  p.exams.push({ id: "v8", track: "AZ-900", mode: "integral", contentVersion: 8,
    ids, deadline: 2000, finished: false, answers: {}, results: [] });
  change(p, { type: "exam", mode: "integral", value: "AZ-900" }, 1000);
  assert.equal(p.exams.length, 1);
  for (const old of fundamentalsArchive) {
    const item = catalog.questions.find((q) => q.id === old.id)!;
    assert.equal(item.prompt, old.prompt);
    assert.deepEqual(item.options, old.options);
    for (const index of old.correctOptions ?? [old.answer]) {
      change(p, { type: "answer", id: "v8", value: old.id, index, selected: true }, 1500);
    }
  }
  assert.ok(expire(p, 2000));
  assert.ok(p.exams[0].results.every((r) => r.hit));
  change(p, { type: "exam", mode: "integral", value: "AZ-900" }, 2100);
  assert.ok(p.exams[1].ids.every((id) => !ids.includes(id)));
});

for (const [version, historical, domain, singles, hash] of [
  [3, archive, 3, 13, "4eba45cb10badd88cbd0ea6612365c4b78e220f021cfb70e5f4493b1dcd5d1e2"],
  [4, identityArchive, 0, 15, "3d109303f0a492f4ea27c0d2f5803caac8521bde0d01b83081ee894c8fd7d395"],
  [5, computeArchive, 2, 24, "2c4be5923c0eaaff303093cc768f53de3f10414c03cfea045794f5b5c3954c95"],
  [6, storageArchive, 1, 17, "ea151d2fa109b93eb59404ad5584c07705a699a25122c36d8deb736f888ade06"],
  [6, monitoringArchive, 4, 13, "3ccb0947270f2fb2c7bdf2bd90376443e7cfdfcfe583b0cc1e897b99e9a07c17"],
] as const) {
  test(`revisión ${version}, dominio ${domain + 1}: se conservan opciones, plazo, corrección y enlaces`, () => {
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
