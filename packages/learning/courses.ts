import { courseInfo } from "../courses.ts";
import { courseFiles } from "#course-files";
import type {
  Catalog,
  Track,
  Lesson,
  Question,
  Unit,
  UnitSection,
  Workshop,
} from "../model.ts";

type Item = {
  id?: string;
  prompt: string;
  options: string[];
  answer: number;
  feedback: string[];
};
type UnitSource = Pick<Lesson, "id" | "title" | "summary"> &
  Pick<Unit, "prereq" | "diagram" | "domain"> & {
    challenge: Item;
    sections: (Omit<UnitSection, "criterion"> & { quiz: Item; exam: Item })[];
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
  const files = courseFiles(prefix);
  const read = (name: string) => files[name];
  const workshops = read("talleres.json") as WorkshopSource[];
  const notebooks = read("cuadernos.json") as (Unit["notebook"] & {
    lesson: string;
  })[];
  const multiple = read("seleccion-multiple.json") as BankItem[];
  const variants = read("variantes.json") as BankItem[];
  const criteria = read("criterios.json") as Record<string, UnitSection["criterion"]>;
  const sources: UnitSource[] = Object.keys(files)
    .filter((name) => /^az(?:900|104)-\d\d\.json$/.test(name))
    .sort()
    .map((name) => read(name) as UnitSource);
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
        sections: s.sections.map(({ quiz, exam, ...section }) => ({
          ...section,
          criterion: criteria[section.id],
        })),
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
        lesson: s.id,
        objective: section.id,
        ...section[kind],
        id: section[kind].id ?? kind + "-" + section.id,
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

  return { units, questions, variants, workshops, multiple, finalPools, practice };
}
export const courses = {
  "AZ-900": loadCourse("AZ-900"),
  "AZ-104": loadCourse("AZ-104"),
};
