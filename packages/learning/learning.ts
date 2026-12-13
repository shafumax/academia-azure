import { exercises, runExercise } from "./operations.ts";
import baseCatalog from "../../content/es/catalogo.json" with { type: "json" };
import decisionsData from "../../content/es/decisiones.json" with { type: "json" };
import archivedNetworkQuestions from "../../content/es/historico/redes-v3.json" with { type: "json" };
import archivedIdentityQuestions from "../../content/es/historico/identidad-gobernanza-v4.json" with { type: "json" };
import archivedComputeQuestions from "../../content/es/historico/computo-v5.json" with { type: "json" };
import archivedStorageQuestions from "../../content/es/historico/almacenamiento-v6.json" with { type: "json" };
import archivedMonitoringQuestions from "../../content/es/historico/supervision-v6.json" with { type: "json" };
import archivedFundamentals from "../../content/es/historico/az900-v8.json" with { type: "json" };
import controls from "../../content/es/controles.json" with { type: "json" };
import { apply, grade, initialCloud } from "../simulation.ts";
import { runCommand } from "../commands.ts";
import { vmActions } from "../machines.ts";
import { storageActions } from "../storage.ts";
import { courses, type BankItem } from "./courses.ts";
import { courseInfo } from "../courses.ts";
import type {
  Action,
  Attempt,
  Catalog,
  Exam,
  Profile,
  Question,
  Track,
} from "../model.ts";

const portalActions = { ...vmActions, ...storageActions };
const content = baseCatalog as unknown as Catalog & {
  questions: (Question & { answer: number; feedback: string[] })[];
};
const legacyBank = content.questions as (Question & {
  answer: number;
  feedback: string[];
})[];
const allCourses = Object.values(courses);
const questions = allCourses.flatMap((c) => c.questions);
const workshops = allCourses.flatMap((c) => c.workshops);
const bank: BankItem[] = [
  ...controls,
  ...archivedFundamentals,
  ...archivedNetworkQuestions,
  ...archivedIdentityQuestions,
  ...archivedComputeQuestions,
  ...archivedStorageQuestions,
  ...archivedMonitoringQuestions,
  ...legacyBank,
  ...questions,
  ...allCourses.flatMap((c) => c.variants),
  ...allCourses.flatMap((c) => c.multiple),
];
const legacyDecisions = decisionsData as (Catalog["cases"][number] & {
  answer: number;
  feedback: string[];
})[];
const decisions = [
  ...legacyDecisions,
  ...allCourses.flatMap((c) => c.practice),
];
export const catalog: Catalog = {
  ...content,
  exercises,
  lessons: [
    ...content.lessons.filter((l) => l.track === "AZ-900"),
    ...courses["AZ-900"].units,
    ...content.lessons.filter((l) => l.track === "AZ-104"),
    ...courses["AZ-104"].units,
  ],
  cases: decisions.map(({ answer, feedback, ...rest }) => rest),
  questions: bank.map(({ answer, feedback, correctOptions, ...q }) => q),
};
export function finish(exam: Exam) {
  exam.results = exam.ids.map((id) => {
    const q = bank.find((x) => x.id === id)!;
    const given = exam.answers[id];
    return {
      id,
      correct: q.answer,
      correctOptions: q.correctOptions,
      feedback: q.feedback,
      hit: q.correctOptions
        ? Array.isArray(given) &&
          given.length === q.correctOptions.length &&
          q.correctOptions.every((i) => given.includes(i))
        : given === q.answer,
    };
  });
  exam.finished = true;
}
export function expire(p: Profile, now: number) {
  let changed = false;
  for (const e of p.exams)
    if (!e.finished && e.deadline !== null && e.deadline <= now) {
      finish(e);
      changed = true;
    }
  return changed;
}
function shuffle<T>(items: T[]) {
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}
// Cada objetivo tiene casos equivalentes. La introducción usa su propia clave.
const topicItems = new Map<string, BankItem[]>();
for (const q of [
  ...legacyBank,
  ...questions.filter((q) => q.id.startsWith("quiz-")),
  ...allCourses.flatMap((course) => course.variants),
]) {
  const key = q.objective ?? q.lesson;
  const items = topicItems.get(key) ?? [];
  items.push(q);
  topicItems.set(key, items);
}

function pageCheck(p: Profile, key: string, items: BankItem[]) {
  p.pageChecks ??= {};
  if (!p.pageChecks[key]) {
    // Los finales anteriores a la revisión 8 ya podían contener el quiz original.
    const previous = new Set(p.exams.flatMap((exam) => exam.ids));
    const unseen = items.filter((q) => !previous.has(q.id));
    const pool = unseen.length ? unseen : items;
    p.pageChecks[key] = { questionId: pool[Math.floor(Math.random() * pool.length)].id };
  }
  return p.pageChecks[key];
}

export function change(p: Profile, a: Action, now = Date.now()) {
  const v = a.value ?? "";
  if (a.type === "pageCheck") {
    const key = a.id ?? "";
    const items = topicItems.get(key);
    if (!items) throw Error("Objetivo de lectura desconocido.");
    if (a.index === undefined) {
      pageCheck(p, key, items);
      return;
    }
    const check = p.pageChecks?.[key];
    const q = items.find((item) => item.id === check?.questionId);
    if (!check || !q || q.id !== v || !Number.isInteger(a.index) ||
        a.index < 0 || a.index >= q.options.length)
      throw Error("Elegí una respuesta de la comprobación abierta.");
    check.result ??= { selected: a.index, correct: q.answer, feedback: q.feedback };
    return;
  }
  if (
    a.type === "exerciseStart" ||
    a.type === "exerciseApply" ||
    a.type === "exerciseProbe"
  )
    return runExercise(p, a, catalog.version);
  if (a.type === "workshop") {
    const w = workshops.find((x) => x.lesson === a.id);
    const draft = p.workshopDrafts?.[a.id ?? ""];
    const values = a.values ?? draft?.values;
    if (
      !w ||
      !Array.isArray(values) ||
      values.length !== w.fields.length ||
      !w.fields.every(
        (field, i) =>
          Number.isInteger(values[i]) &&
          values[i] >= 0 &&
          values[i] < field.options.length,
      )
    )
      throw Error("Completá cada decisión del taller.");
    p.workshops ??= {};
    if (draft) {
      draft.values = [...values];
      draft.guided ||= a.guided === true;
    }
    p.workshops[w.lesson] = {
      values: [...values],
      guided: draft?.guided ?? (a.guided === true),
      checks: w.fields.map((field, i) => values[i] === field.answer),
      feedback: w.fields.map((field) => field.reason),
    };
    return;
  }
  if (a.type === "workshopEdit") {
    const draft = p.workshopDrafts?.[a.id ?? ""];
    if (!draft) throw Error("Abrí el taller para elegir una configuración.");
    if (a.guided === true) {
      draft.guided = true;
      return;
    }
    const { index, optionIndex } = a;
    if (index === undefined || !Number.isInteger(index) || optionIndex === undefined ||
      !Number.isInteger(optionIndex) || !draft.order[index] ||
      (optionIndex !== -1 && !draft.order[index].includes(optionIndex)))
      throw Error("Elegí una opción del taller.");
    draft.values[index] = optionIndex;
    return;
  }
  if (a.type === "decision") {
    const task = decisions.find((d) => d.id === a.id);
    const i = a.index;
    if (
      !task ||
      i === undefined ||
      !Number.isInteger(i) ||
      i < 0 ||
      i >= task.options.length
    )
      throw Error("Selección inválida.");
    p.decisions ??= {};
    p.decisions[task.id] = {
      index: i,
      ok: i === task.answer,
      why: task.feedback[i],
    };
    return;
  }
  if (a.type === "theme") {
    if (v !== "dark" && v !== "light") throw Error("Tema desconocido.");
    p.theme = v;
    return;
  }
  if (a.type === "read" || a.type === "open") {
    const lesson = catalog.lessons.find((l) => l.id === a.id);
    if (!lesson) throw Error("Clase desconocida.");
    if (a.type === "open" && lesson.unit &&
      !p.workshopDrafts?.[lesson.id]) {
      const previous = p.workshops?.[lesson.id];
      const fields = lesson.unit.workshop.fields;
      p.workshopDrafts ??= {};
      p.workshopDrafts[lesson.id] = {
        order: fields.map((field) => {
          const indices = field.options.map((_, i) => i);
          return previous ? indices : shuffle(indices);
        }),
        values: previous ? [...previous.values] : fields.map(() => -1),
        guided: previous?.guided ?? false,
      };
    }
    p.lastLesson = a.id!;
    if (a.type === "read" && !p.read.includes(a.id!)) p.read.push(a.id!);
    return;
  }
  if (a.type === "lab") {
    const lab = catalog.labs.find((l) => l.id === v);
    if (!lab) throw Error("Laboratorio desconocido.");
    const last = p.attempts.findLast((t) => t.scenario === v);
    if (last && a.mode !== "nuevo") return;
    const t: Attempt = {
      contentVersion: catalog.version,
      id: crypto.randomUUID(),
      scenario: lab.id,
      cloud: initialCloud(lab.id),
      actor: "admin",
      shell: "cli",
      history: [],
      checks: [],
      hints: 0,
      done: false,
      started: now,
    };
    p.attempts.push(t);
    return;
  }
  if (a.type === "exam") {
    if (
      !["AZ-900", "AZ-104"].includes(v) ||
      !["ensayo", "modulo", "unidad", "integral", "diagnostico", "validacion"].includes(a.mode ?? "") ||
      (a.mode === "diagnostico" && v !== "AZ-104") ||
      (a.mode === "unidad" &&
        !catalog.lessons.some((l) => l.id === a.id && l.track === v))
    )
      throw Error("Elegí una evaluación válida.");
    const lesson = a.mode === "unidad" ? a.id : undefined;
    if (
      p.exams.some(
        (e) =>
          e.track === v &&
          e.mode === a.mode &&
          e.lesson === lesson &&
          (!e.finished || a.mode === "validacion" || a.mode === "diagnostico"),
      )
    )
      return;
    let ids: string[];
    let firstSeen: string[] | undefined;
    if (a.mode === "diagnostico" || a.mode === "validacion") {
      const prefix = a.mode === "diagnostico" ? "entrada-" : "cierre-" + v.slice(3) + "-";
      ids = shuffle(controls.filter((q) => q.id.startsWith(prefix)).map((q) => q.id));
    } else if (a.mode === "integral") {
      const counts = courseInfo[v as Track].distribution;
      const { finalPools } = courses[v as Track];
      const usage = new Map<string, number>();
      for (const previous of p.exams) {
        if (previous.track !== v || previous.mode !== "integral") continue;
        for (const id of previous.ids) usage.set(id, (usage.get(id) ?? 0) + 1);
      }
      // El sorteo previo resuelve los empates entre preguntas igual de usadas.
      const draw = (pool: string[], count: number) =>
        shuffle([...pool])
          .sort((a, b) => (usage.get(a) ?? 0) - (usage.get(b) ?? 0))
          .slice(0, count);
      ids = shuffle(
        finalPools.flatMap((pool, i) => [
          ...draw(pool.single, counts[i] - 2),
          ...draw(pool.multiple, 2),
        ]),
      );
      firstSeen = ids.filter((id) => !usage.has(id));
    } else if (a.mode === "unidad") {
      const unit = catalog.lessons.find((l) => l.id === lesson)!;
      const keys = unit.unit?.sections.map((s) => s.id) ?? [unit.id];
      ids = shuffle(keys.map((key) => {
        const items = topicItems.get(key)!;
        const check = pageCheck(p, key, items);
        return shuffle(items.filter((q) => q.id !== check.questionId))[0].id;
      }));
    } else {
      ids = shuffle(
        legacyBank
          .filter(
            (q) => catalog.lessons.find((l) => l.id === q.lesson)?.track === v,
          )
          .map((q) => q.id),
      );
      if (a.mode === "modulo") ids = ids.slice(0, 3);
    }
    p.exams.push({
      contentVersion: catalog.version,
      id: crypto.randomUUID(),
      track: v as Track,
      mode: a.mode as Exam["mode"],
      lesson,
      ids,
      firstSeen,
      answers: {},
      deadline:
        a.mode === "integral"
          ? now + courseInfo[v as Track].minutes * 60_000
          : a.mode === "ensayo"
            ? now + 5 * 60_000
            : null,
      finished: false,
      results: [],
    });
    return;
  }
  if (a.type === "answer" || a.type === "submit") {
    const e = p.exams.find((x) => x.id === a.id);
    if (!e) throw Error("Intento inexistente.");
    if (e.finished) return;
    if (a.type === "submit") {
      finish(e);
      return;
    }
    const q = bank.find((x) => x.id === v);
    if (
      !q ||
      !e.ids.includes(v) ||
      !Number.isInteger(a.index) ||
      a.index! < 0 ||
      a.index! >= q.options.length
    )
      throw Error("Respuesta inválida.");
    if (q.pick) {
      if (typeof a.selected !== "boolean") throw Error("Indicá la selección.");
      const previous = e.answers[v];
      const chosen = new Set(Array.isArray(previous) ? previous : []);
      if (a.selected) chosen.add(a.index!);
      else chosen.delete(a.index!);
      if (chosen.size > q.pick)
        throw Error("Desmarcá una opción antes de elegir otra.");
      if (chosen.size) e.answers[v] = [...chosen].sort((x, y) => x - y);
      else delete e.answers[v];
    } else e.answers[v] = a.index!;
    return;
  }
  const t = p.attempts.find((x) => x.id === a.id);
  if (!t || t.done)
    throw Error("Abrí un intento activo para realizar esta acción.");
  if (a.type === "actor") {
    if (!["admin", "ana", "luis"].includes(v))
      throw Error("Identidad inválida.");
    t.actor = v as Attempt["actor"];
    return;
  }
  if (a.type === "shell") {
    if (v !== "cli" && v !== "ps") throw Error("Terminal inválida.");
    t.shell = v;
    return;
  }
  if (a.type === "hint") {
    t.hints = Math.min(3, t.hints + 1);
    return;
  }
  if (a.type === "grade") {
    t.checks = grade(t.cloud, t.scenario, t.contentVersion ?? 1);
    t.done = t.checks.every((x) => x.ok);
    return;
  }
  if (a.type === "operation" && a.op) {
    const result = apply(t.cloud, t.actor, a.op);
    t.checks = [];
    t.history.push({
      shell: t.shell,
      actor: t.actor,
      at: now,
      command: "Portal · " + (Object.hasOwn(portalActions, a.op.kind)
        ? [portalActions[a.op.kind as keyof typeof portalActions], a.op.name, a.op.file, a.op.mode].filter(Boolean).join(" · ")
        : a.op.kind),
      output: result,
    });
    return;
  }
  if (a.type === "command") {
    const cmd = v.trim();
    const result = runCommand(t.cloud, t.actor, t.shell, cmd);
    t.checks = [];
    t.history.push({
      shell: t.shell,
      actor: t.actor,
      at: now,
      command: cmd.slice(0, 1000),
      output: result,
    });
    return;
  }
  throw Error("Acción desconocida.");
}
