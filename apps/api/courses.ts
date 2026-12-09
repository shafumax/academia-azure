import { courseInfo } from "../../packages/courses.ts";
import { readFileSync, readdirSync } from "node:fs";
import type {
  Catalog,
  Track,
  Lesson,
  Question,
  Unit,
  UnitSection,
  Workshop,
} from "../../packages/model.ts";

type Item = {
  prompt: string;
  options: string[];
  answer: number;
  feedback: string[];
};
type UnitSource = Pick<Lesson, "id" | "title" | "summary"> &
  Pick<Unit, "prereq" | "diagram" | "domain"> & {
    challenge: Item;
    sections: (UnitSection & { quiz: Item; exam: Item })[];
  };
type WorkshopSource = Omit<Workshop, "fields"> & {
  fields: (Workshop["fields"][number] & { answer: number; reason: string })[];
};
export type BankItem = Question & {
  answer: number;
  feedback: string[];
  correctOptions?: number[];
};
function loadCourse(track: Track) {
  const prefix = track.toLowerCase().replace("-", "");
  const dir = new URL("../../content/es/" + prefix + "/", import.meta.url);
  const read = (name: string) =>
    JSON.parse(readFileSync(new URL(name, dir), "utf8"));
  const workshops = read("talleres.json") as WorkshopSource[];
  const notebooks = read("cuadernos.json") as (Unit["notebook"] & {
    lesson: string;
  })[];
  const multiple = read("seleccion-multiple.json") as BankItem[];
  const sources: UnitSource[] = readdirSync(dir)
    .filter((name) => /^az(?:900|104)-\d\d\.json$/.test(name))
    .sort()
    .map(read);
  const units: Lesson[] = sources.map((s) => {
    const w = workshops.find((w) => w.lesson === s.id)!;
    return {
      id: s.id,
      track,
      title: s.title,
      summary: s.summary,
      minutes: 5 + 4 * s.sections.length,
      source: s.sections[0].source,
      objective: s.sections.map((x) => x.id).join(", "),
      unit: {
        domain: s.domain,
        prereq: s.prereq,
        diagram: s.diagram,
        notebook: notebooks.find((b) => b.lesson === s.id)!,
        sections: s.sections.map(({ quiz, exam, ...section }) => section),
        workshop: {
          ...w,
          fields: w.fields.map(({ label, options }) => ({ label, options })),
        },
      },
    };
  });
  const practice = sources.map((s) => ({
    id: "reto-" + s.id,
    lesson: s.id,
    kind: "Reto autónomo",
    brief: s.challenge.prompt,
    options: s.challenge.options,
    answer: s.challenge.answer,
    feedback: s.challenge.feedback,
  })) satisfies (Catalog["cases"][number] & {
    answer: number;
    feedback: string[];
  })[];
  const questions = sources.flatMap((s) =>
    s.sections.flatMap((section) =>
      (["quiz", "exam"] as const).map((kind) => ({
        id: kind + "-" + section.id,
        lesson: s.id,
        objective: section.id,
        ...section[kind],
      })),
    ),
  ) satisfies (Question & { answer: number; feedback: string[] })[];
  const finalPools = courseInfo[track].domains.map((_, index) => {
    const lessons = new Set(
      units.filter((l) => l.unit?.domain === index + 1).map((l) => l.id),
    );
    return {
      single: questions
        .filter((q) => q.id.startsWith("exam-") && lessons.has(q.lesson))
        .map((q) => q.id),
      multiple: multiple.filter((q) => lessons.has(q.lesson)).map((q) => q.id),
    };
  });

  return { units, questions, workshops, multiple, finalPools, practice };
}
export const courses = {
  "AZ-900": loadCourse("AZ-900"),
  "AZ-104": loadCourse("AZ-104"),
};
