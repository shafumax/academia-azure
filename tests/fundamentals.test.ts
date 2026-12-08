import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { catalog, change, expire } from "../apps/api/learning.ts";
import {
  units,
  questions,
  multiple,
  workshops,
  practice,
} from "../apps/api/fundamentals.ts";
import { emptyProfile } from "../packages/model.ts";

test("cada uno de los 57 objetivos tiene teoría, caso, fuente y dos preguntas distintas", () => {
  const roadmap = readFileSync(
    new URL("../docs/teoria/AZ-900.md", import.meta.url),
    "utf8",
  );
  const ids = [...roadmap.matchAll(/^\| (900\.\d\d\.\d\d) \|/gm)].map(
    (m) => m[1],
  );
  assert.equal(ids.length, 57);
  assert.deepEqual(
    units.flatMap((l) => l.unit!.sections.map((s) => s.id)),
    ids,
  );
  assert.equal(units.length, 11);
  const prompts = new Set<string>();
  for (const l of units) {
    const notebook = l.unit!.notebook;
    assert.ok(notebook.terms.length && notebook.prompt && notebook.why);
    assert.ok(
      notebook.rows.every((row) => row.length === notebook.columns.length),
    );
    assert.equal(l.unit!.diagram.rows.length, 3);
    for (const row of l.unit!.diagram.rows) assert.equal(row.length, 3);
    for (const s of l.unit!.sections) {
      assert.match(s.source, /^https:\/\/learn\.microsoft\.com\/es-es\//);
      assert.ok(roadmap.includes("(" + s.source + ")"));
      assert.ok(roadmap.includes("#clase/" + l.id + "/" + s.id + ")"));
      assert.ok(s.theory && s.task && s.solution);
      assert.ok(!("quiz" in s || "exam" in s));
      const pair = questions.filter((q) => q.objective === s.id);
      assert.equal(pair.length, 2);
      for (const q of pair) {
        assert.ok(!prompts.has(q.prompt));
        prompts.add(q.prompt);
        assert.equal(q.options.length, q.feedback.length);
        assert.ok(q.options[q.answer] && q.feedback.every(Boolean));
      }
    }
  }
  assert.equal(prompts.size, 114);
  assert.equal(
    new Set(catalog.questions.map((q) => q.id)).size,
    catalog.questions.length,
  );
  assert.ok(
    catalog.questions.every(
      (q) => !("correctOptions" in q || "answer" in q || "feedback" in q),
    ),
  );
});

test("cada módulo tiene un taller verificable, un reto autónomo y una prueba de sus objetivos", () => {
  const p = emptyProfile();
  for (const l of units) {
    const w = workshops.find((w) => w.lesson === l.id)!;
    const values = w.fields.map((f) => f.answer);
    assert.throws(() => change(p, { type: "workshop", id: l.id, values: [] }));
    change(p, {
      type: "workshop",
      id: l.id,
      values: values.map((v, i) => (v + 1) % w.fields[i].options.length),
    });
    assert.ok(p.workshops![l.id].checks.every((ok) => !ok));
    change(p, { type: "workshop", id: l.id, values, guided: true });
    assert.ok(
      p.workshops![l.id].checks.every(Boolean) && p.workshops![l.id].guided,
    );
    const decision = practice.find((d) => d.lesson === l.id)!;
    change(p, { type: "decision", id: decision.id, index: decision.answer });
    assert.ok(p.decisions![decision.id].ok);
    change(p, { type: "exam", value: "AZ-900", mode: "unidad", id: l.id });
    const e = p.exams.at(-1)!;
    assert.deepEqual(
      [...e.ids].sort(),
      l.unit!.sections.map((s) => "quiz-" + s.id).sort(),
    );
    for (const id of e.ids)
      change(p, {
        type: "answer",
        id: e.id,
        value: id,
        index: questions.find((q) => q.id === id)!.answer,
      });
    change(p, { type: "submit", id: e.id });
    assert.ok(e.results.every((r) => r.hit));
  }
  assert.throws(() =>
    change(p, { type: "exam", value: "AZ-104", mode: "integral" }),
  );
  assert.throws(() =>
    change(p, {
      type: "exam",
      value: "AZ-900",
      mode: "unidad",
      id: "desconocido",
    }),
  );
});

test("el integral conserva pesos, selección, vencimiento y corrección de respuestas múltiples", () => {
  for (let i = 0; i < 12; i++) {
    const p = emptyProfile(),
      action = { type: "exam", mode: "integral", value: "AZ-900" } as const;
    change(p, action, 1000);
    const e = p.exams[0],
      ids = [...e.ids];
    assert.equal(new Set(e.ids).size, 40);
    assert.equal(e.deadline, 2701000);
    const drawn = e.ids.map(
      (id) => catalog.questions.find((q) => q.id === id)!,
    );
    const domain = (lesson: string) =>
      units.find((l) => l.id === lesson)!.unit!.domain;
    assert.deepEqual(
      [1, 2, 3].map((d) => drawn.filter((q) => domain(q.lesson) === d).length),
      [11, 16, 13],
    );
    assert.equal(drawn.filter((q) => q.pick === 2).length, 6);
    change(p, action, 1001);
    assert.equal(p.exams.length, 1);
    assert.deepEqual(e.ids, ids);
    const q = multiple.find((q) => e.ids.includes(q.id))!;
    const [a, b] = q.correctOptions!;
    change(p, {
      type: "answer",
      value: q.id,
      id: e.id,
      index: a,
      selected: true,
    });
    change(p, {
      type: "answer",
      value: q.id,
      id: e.id,
      index: a,
      selected: false,
    });
    assert.equal(e.answers[q.id], undefined);
    for (const idx of [b, a])
      change(p, {
        type: "answer",
        value: q.id,
        id: e.id,
        index: idx,
        selected: true,
      });
    assert.throws(() =>
      change(p, {
        type: "answer",
        value: q.id,
        id: e.id,
        index: q.options.findIndex((_, j) => !q.correctOptions!.includes(j)),
        selected: true,
      }),
    );
    const partial = multiple.find((x) => x.id !== q.id && ids.includes(x.id))!;
    change(p, {
      type: "answer",
      value: partial.id,
      id: e.id,
      index: partial.answer,
      selected: true,
    });
    assert.ok(!expire(p, e.deadline! - 1) && expire(p, e.deadline!));
    assert.equal(e.results.filter((r) => r.hit).length, 1);
    assert.deepEqual(
      e.results.find((r) => r.id === q.id)?.correctOptions,
      q.correctOptions,
    );
  }
});
test("un perfil de la versión inicial conserva clases, respuestas y corrección", () => {
  const p = emptyProfile();
  p.read = ["nube", "jerarquia"];
  p.version = 4;
  p.exams = [
    {
      id: "anterior",
      contentVersion: 1,
      track: "AZ-900",
      mode: "ensayo",
      ids: ["n1"],
      answers: { n1: 0 },
      deadline: 2000,
      finished: false,
      results: [],
    },
  ];
  change(p, { type: "exam", mode: "integral", value: "AZ-900" }, 1000);
  assert.ok(expire(p, 2000));
  assert.equal(p.exams[0].results[0].id, "n1");
  assert.equal(p.exams[1].ids.length, 40);
  assert.equal(p.exams[0].contentVersion, 1);
  assert.deepEqual(p.read, ["nube", "jerarquia"]);
});
