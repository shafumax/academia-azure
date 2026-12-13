import test from "node:test";
import assert from "node:assert/strict";
import { catalog, change, expire } from "../packages/learning/learning.ts";
import { readBackup } from "../packages/learning/backup.ts";
import { emptyProfile } from "../packages/model.ts";
import { courses } from "../packages/learning/courses.ts";
import controls from "../content/es/controles.json" with { type: "json" };

test("la prueba de cierre reserva un caso por dominio y admite una sola entrega", () => {
  for (const track of ["AZ-900", "AZ-104"] as const) {
    const p = emptyProfile();
    const action = { type: "exam", mode: "validacion", value: track } as const;
    change(p, action);
    const e = p.exams[0];
    const domains = e.ids.map((id) => {
      const item = controls.find((q) => q.id === id)!;
      const unit = courses[track].units.find((l) => l.id === item.lesson)!.unit!;
      assert.ok(unit.sections.some((s) => s.id === item.objective));
      assert.equal(item.options.length, item.feedback.length);
      change(p, { type: "answer", id: e.id, value: id, index: item.answer });
      return unit.domain;
    });
    assert.deepEqual(domains.sort(), track === "AZ-900" ? [1, 2, 3] : [1, 2, 3, 4, 5]);
    change(p, { type: "submit", id: e.id });
    change(p, action);
    assert.equal(p.exams.length, 1);
    assert.ok(e.results.every((item) => item.hit));
    change(p, { type: "exam", mode: "integral", value: track });
    assert.ok(p.exams[1].ids.every((id) => !e.ids.includes(id)));
  }
});

test("la copia conserva preguntas, taller, laboratorio, diagnóstico y vencimiento del simulacro", () => {
  const p = emptyProfile();
  change(p, { type: "open", id: "az104-02" });
  change(p, { type: "pageCheck", id: "104.02.01" });
  change(p, { type: "exerciseStart", value: "az104-02" });
  change(p, { type: "lab", value: "alta" });
  change(p, { type: "exam", mode: "diagnostico", value: "AZ-104" });
  assert.equal(p.exams[0].ids.length, 5);
  change(p, { type: "exam", mode: "integral", value: "AZ-900" }, 500);
  const e = p.exams[1];
  change(p, { type: "answer", id: e.id, value: e.ids[0], index: 0, selected: true });
  const serialize = () => JSON.stringify({ format: "academia-azure/1", revision: catalog.version, profile: p });
  const restored = readBackup(serialize(), catalog);
  assert.deepEqual(restored, JSON.parse(JSON.stringify(p)));
  assert.ok(expire(restored, e.deadline!));
  assert.equal(restored.exams[1].results.length, 40);
  assert.throws(() => readBackup("{", catalog));
  assert.throws(() => readBackup("{}", catalog));
  p.workshopDrafts!["az104-02"].order[0] = [100];
  assert.throws(() => readBackup(serialize(), catalog));
});
