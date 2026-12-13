import { z } from "zod";
import type { Catalog, Profile } from "../model.ts";
import { initialFleet, sizes, type Size } from "../machines.ts";

const text = z.string();
const index = z.number().int().nonnegative();
const flag = z.boolean();
const actor = z.enum(["admin", "ana", "luis"]);
const shell = z.enum(["cli", "ps"]);
const list = z.array(text);
const numbers = z.array(index);
const ids = text.min(1).refine((id) => !(id in Object.prototype));
const result = z.object({
  id: ids, correct: index, correctOptions: numbers.optional(), feedback: list, hit: flag,
});
const exam = z.object({
  id: ids, track: z.enum(["AZ-900", "AZ-104"]), contentVersion: index,
  mode: z.enum(["modulo", "ensayo", "unidad", "integral", "diagnostico", "validacion"]),
  lesson: ids.optional(), ids: list.nonempty(), firstSeen: list.optional(),
  answers: z.record(ids, z.union([index, numbers])),
  deadline: index.nullable(), finished: flag, results: z.array(result),
});
const attempt = z.object({
  id: ids, contentVersion: index, scenario: z.enum(["alta", "delegacion", "incidente", "ahorro", "capacidad"]),
  actor, shell, hints: index, done: flag, started: index,
  history: z.array(z.object({ shell, command: text, output: text, actor: actor.optional(), at: index.optional() })),
  checks: z.array(z.object({ label: text, ok: flag })),
  cloud: z.object({
    fleet: z.object({
      scenario: z.enum(["ahorro", "capacidad"]),
      items: z.array(z.object({
        name: ids, group: ids, power: z.enum(["running", "stopped", "deallocated"]),
        size: z.enum(Object.keys(sizes) as [Size, ...Size[]]), disk: index, changes: index,
        diagnosed: flag.optional(), verified: index.optional(),
      })),
    }).optional(),
    resources: z.record(ids, text), groups: z.record(ids, list), verifiedGroups: list.optional(),
    grants: z.array(z.object({ group: ids, role: z.enum(["Reader", "Contributor"]), scope: text })),
    revision: index,
    observations: z.array(z.object({ actor, target: text, write: flag, allowed: flag, revision: index })),
  }),
});
const profile = z.object({
  version: index, theme: z.enum(["light", "dark"]), read: list, lastLesson: ids.nullable(),
  exams: z.array(exam), attempts: z.array(attempt),
  decisions: z.record(ids, z.object({ index, ok: flag, why: text })).optional(),
  workshops: z.record(ids, z.object({
    values: numbers, checks: z.array(flag), feedback: list, guided: flag,
  })).optional(),
  workshopDrafts: z.record(ids, z.object({
    values: z.array(z.number().int().min(-1)), order: z.array(numbers), guided: flag,
  })).optional(),
  pageChecks: z.record(ids, z.object({
    questionId: ids, result: z.object({ selected: index, correct: index, feedback: list }).optional(),
  })).optional(),
  exercises: z.array(z.object({
    id: ids, lesson: ids, contentVersion: index, values: numbers, diagnosed: flag.optional(),
    observations: z.record(ids, z.object({ result: text, ok: flag })), done: flag,
  })).optional(),
});
const backup = z.object({ format: z.literal("academia-azure/1"), revision: index, profile });

export function readBackup(input: string, catalog: Catalog): Profile {
  const invalid = new Error("Copia incompleta o incompatible. Usá un archivo exportado desde Mi progreso.");
  let value: unknown;
  try {
    value = JSON.parse(input);
  } catch {
    throw invalid;
  }
  const parsed = backup.safeParse(value);
  if (!parsed.success || parsed.data.revision > catalog.version) throw invalid;
  const p = parsed.data.profile;
  for (const { scenario, cloud } of p.attempts) {
    const fleet = cloud.fleet;
    if (scenario !== "ahorro" && scenario !== "capacidad") {
      if (fleet) throw invalid;
      continue;
    }
    const initial = initialFleet(scenario);
    if (!fleet || fleet.scenario !== scenario || fleet.items.length !== initial.items.length ||
      !initial.items.every((orig) => fleet.items.some((vm) => vm.name === orig.name &&
        vm.group === orig.group && vm.disk === orig.disk && Object.hasOwn(cloud.resources, vm.group) &&
        (vm.verified === undefined || vm.verified === vm.changes)))) throw invalid;
  }
  const lessons = new Map(catalog.lessons.map((lesson) => [lesson.id, lesson]));
  const questions = new Map(catalog.questions.map((q) => [q.id, q]));
  if (p.read.some((id) => !lessons.has(id)) || (p.lastLesson && !lessons.has(p.lastLesson))) throw invalid;
  for (const e of p.exams) {
    if (e.lesson && !lessons.has(e.lesson)) throw invalid;
    if (e.ids.some((id) => !questions.has(id)) || new Set(e.ids).size !== e.ids.length) throw invalid;
    if (e.results.length !== (e.finished ? e.ids.length : 0)) throw invalid;
    if (e.results.some((r, i) => r.id !== e.ids[i] || r.feedback.length !== questions.get(r.id)?.options.length)) throw invalid;
    for (const [id, answer] of Object.entries(e.answers)) {
      const q = questions.get(id);
      if (!q || !e.ids.includes(id) || !!q.pick !== Array.isArray(answer)) throw invalid;
      const chosen = Array.isArray(answer) ? answer : [answer];
      if (chosen.length > (q.pick ?? 1) || chosen.some((i) => i >= q.options.length)) throw invalid;
    }
  }
  for (const [id, draft] of Object.entries(p.workshopDrafts ?? {})) {
    const fields = lessons.get(id)?.unit?.workshop.fields;
    if (!fields || fields.length !== draft.order.length || fields.length !== draft.values.length) throw invalid;
    fields.forEach((field, i) => {
      const order = draft.order[i];
      if (order.length !== field.options.length || new Set(order).size !== order.length ||
          order.some((n) => n >= order.length) || draft.values[i] >= order.length) throw invalid;
    });
  }
  for (const item of p.exercises ?? []) {
    const exercise = catalog.exercises.find((x) => x.lesson === item.lesson);
    if (!exercise || exercise.fields.length !== item.values.length ||
        exercise.fields.some((f, i) => item.values[i] >= f.options.length)) throw invalid;
  }
  for (const check of Object.values(p.pageChecks ?? {})) {
    if (!questions.has(check.questionId)) throw invalid;
  }
  return p;
}
