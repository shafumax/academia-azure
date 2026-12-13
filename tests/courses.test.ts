import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { catalog, change, expire } from "../packages/learning/learning.ts";
import { courses } from "../packages/learning/courses.ts";
import { courseInfo } from "../packages/courses.ts";
import { emptyProfile } from "../packages/model.ts";

for (const track of ["AZ-900", "AZ-104"] as const) {
  const { units, questions, multiple, workshops, practice } = courses[track];
  const moduleBank = [...questions.filter((q) => q.id.startsWith("quiz-")), ...courses[track].variants];
  const count = track === "AZ-900" ? 57 : 82;
  test(
    track +
      " vincula cada objetivo con teoría, caso, fuente y dos preguntas distintas",
    () => {
      const roadmap = readFileSync(
        new URL("../docs/teoria/" + track + ".md", import.meta.url),
        "utf8",
      );
      const ids = [
        ...roadmap.matchAll(/^\| ((?:900|104)\.\d\d\.\d\d) \|/gm),
      ].map((m) => m[1]);
      assert.equal(ids.length, count);
      assert.deepEqual(
        units.flatMap((l) => l.unit!.sections.map((s) => s.id)),
        ids,
      );
      assert.equal(units.length, track === "AZ-900" ? 11 : 15);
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
      assert.equal(prompts.size, count * 2);
      assert.equal(courses[track].variants.length, count);
      for (const variant of courses[track].variants) {
        assert.ok(!prompts.has(variant.prompt));
        prompts.add(variant.prompt);
        assert.equal(variant.options.length, variant.feedback.length);
        assert.ok(variant.options[variant.answer] && variant.feedback.every(Boolean));
        const original = questions.find((q) => q.id === "quiz-" + variant.objective);
        assert.equal(original?.lesson, variant.lesson);
      }
      for (const item of multiple) {
        const lesson = units.find((l) => l.id === item.lesson);
        assert.ok(lesson?.unit?.sections.some((s) => s.id === item.objective));
        assert.ok(!prompts.has(item.prompt));
        prompts.add(item.prompt);
        assert.equal(item.feedback.length, item.options.length);
        assert.ok(item.feedback.every(Boolean));
        assert.equal(new Set(item.correctOptions).size, item.pick);
        assert.ok(
          item.correctOptions!.every(
            (i) => Number.isInteger(i) && i >= 0 && i < item.options.length,
          ),
        );
      }
      assert.equal(
        new Set(catalog.questions.map((q) => q.id)).size,
        catalog.questions.length,
      );
      assert.ok(
        catalog.questions.every(
          (q) => !("correctOptions" in q || "answer" in q || "feedback" in q),
        ),
      );
    },
  );

  test(
    track +
      " · cada módulo tiene un taller verificable, un reto autónomo y una prueba de sus objetivos",
    () => {
      const p = emptyProfile();
      for (const l of units) {
        const w = workshops.find((w) => w.lesson === l.id)!;
        const values = w.fields.map((f) => f.answer);
        assert.throws(() =>
          change(p, { type: "workshop", id: l.id, values: [] }),
        );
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
        change(p, {
          type: "decision",
          id: decision.id,
          index: decision.answer,
        });
        assert.ok(p.decisions![decision.id].ok);
        change(p, { type: "exam", value: track, mode: "unidad", id: l.id });
        const e = p.exams.at(-1)!;
        assert.deepEqual(
          e.ids.map((id) => moduleBank.find((q) => q.id === id)!.objective).sort(),
          l.unit!.sections.map((s) => s.id).sort(),
        );
        for (const s of l.unit!.sections) {
          assert.ok(!e.ids.includes(p.pageChecks![s.id].questionId));
          assert.equal(moduleBank.filter((q) => q.objective === s.id).length, 2);
        }
        for (const id of e.ids)
          change(p, {
            type: "answer",
            id: e.id,
            value: id,
            index: moduleBank.find((q) => q.id === id)!.answer,
          });
        change(p, { type: "submit", id: e.id });
        assert.ok(e.results.every((r) => r.hit));
      }
      assert.throws(() =>
        change(p, {
          type: "exam",
          value: "AZ-104",
          mode: "unidad",
          id: "az900-01",
        }),
      );
      assert.throws(() =>
        change(p, {
          type: "exam",
          value: "AZ-900",
          mode: "unidad",
          id: "desconocido",
        }),
      );
    },
  );

  test(
    track +
      " · el integral conserva pesos, selección, vencimiento y corrección de respuestas múltiples",
    () => {
      for (let i = 0; i < 12; i++) {
        const p = emptyProfile(),
          action = { type: "exam", mode: "integral", value: track } as const;
        change(p, action, 1000);
        const e = p.exams[0],
          ids = [...e.ids];
        assert.equal(new Set(e.ids).size, 40);
        assert.equal(e.deadline, 1000 + courseInfo[track].minutes * 60_000);
        const drawn = e.ids.map(
          (id) => catalog.questions.find((q) => q.id === id)!,
        );
        const domain = (lesson: string) =>
          units.find((l) => l.id === lesson)!.unit!.domain;
        assert.deepEqual(
          courseInfo[track].domains.map(
            (_, i) => drawn.filter((q) => domain(q.lesson) === i + 1).length,
          ),
          courseInfo[track].distribution,
        );
        assert.equal(
          drawn.filter((q) => q.pick === 2).length,
          courseInfo[track].domains.length * 2,
        );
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
            index: q.options.findIndex(
              (_, j) => !q.correctOptions!.includes(j),
            ),
            selected: true,
          }),
        );
        const partial = multiple.find(
          (x) => x.id !== q.id && ids.includes(x.id),
        )!;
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
    },
  );
}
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
