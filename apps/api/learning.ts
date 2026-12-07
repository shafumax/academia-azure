import { randomUUID, randomInt } from "node:crypto";
import { readFileSync } from "node:fs";
import { apply, grade, initialCloud } from "../../packages/simulation.ts";
import { parse, examples } from "../../packages/commands.ts";
import type {
  Action,
  Attempt,
  Catalog,
  Exam,
  Profile,
  Question,
  Track,
} from "../../packages/model.ts";

const content = JSON.parse(
  readFileSync(
    new URL("../../content/es/catalogo.json", import.meta.url),
    "utf8",
  ),
) as Catalog & {
  questions: (Question & { answer: number; feedback: string[] })[];
};
const bank = content.questions as (Question & {
  answer: number;
  feedback: string[];
})[];
const decisions = JSON.parse(
  readFileSync(
    new URL("../../content/es/decisiones.json", import.meta.url),
    "utf8",
  ),
) as (Catalog["cases"][number] & { answer: number; feedback: string[] })[];
export const catalog: Catalog = {
  ...content,
  cases: decisions.map(({ answer, feedback, ...rest }) => rest),
  questions: bank.map(({ answer, feedback, ...q }) => q),
};
export function finish(exam: Exam) {
  exam.results = exam.ids.map((id) => {
    const q = bank.find((x) => x.id === id)!;
    return {
      id,
      correct: q.answer,
      feedback: q.feedback,
      hit: exam.answers[id] === q.answer,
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
    const j = randomInt(i + 1);
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}
export function change(p: Profile, a: Action, now = Date.now()) {
  const v = a.value ?? "";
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
    if (!catalog.lessons.some((l) => l.id === a.id))
      throw Error("Clase desconocida.");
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
      id: randomUUID(),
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
      !["ensayo", "modulo"].includes(a.mode ?? "")
    )
      throw Error("Elegí una evaluación válida.");
    if (p.exams.some((e) => e.track === v && e.mode === a.mode && !e.finished))
      return;
    let ids = shuffle(
      bank
        .filter(
          (q) => catalog.lessons.find((l) => l.id === q.lesson)?.track === v,
        )
        .map((q) => q.id),
    );
    if (a.mode === "modulo") ids = ids.slice(0, 3);
    p.exams.push({
      contentVersion: catalog.version,
      id: randomUUID(),
      track: v as Track,
      mode: a.mode as Exam["mode"],
      ids,
      answers: {},
      deadline: a.mode === "ensayo" ? now + 5 * 60_000 : null,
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
    e.answers[v] = a.index!;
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
    t.checks = grade(t.cloud, t.scenario);
    t.done = t.checks.every((x) => x.ok);
    return;
  }
  if (a.type === "operation" && a.op) {
    const result = apply(t.cloud, t.actor, a.op);
    t.history.push({
      shell: t.shell,
      command: "Portal · " + a.op.kind,
      output: result,
    });
    return;
  }
  if (a.type === "command") {
    const cmd = v.trim();
    let result: string;
    try {
      result = ["ayuda", "help"].includes(cmd.toLowerCase())
        ? examples(t.shell).join("\n")
        : apply(t.cloud, t.actor, parse(cmd, t.shell));
    } catch (e) {
      result = (e as Error).message;
    }
    t.history.push({
      shell: t.shell,
      command: cmd.slice(0, 1000),
      output: result,
    });
    return;
  }
  throw Error("Acción desconocida.");
}
