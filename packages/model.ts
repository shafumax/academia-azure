import type { Actor, Check, Cloud, Scenario } from "./simulation.ts";
import type { Shell } from "./commands.ts";
export type Track = "AZ-900" | "AZ-104";
export type UnitSection = {
  figure?: "cidr" | "scope" | "replication" | "cost";
  criterion: { title: string; text: string; source?: string };
  example?: { title: string; code: string; interpretation: string };
  id: string;
  title: string;
  source: string;
  theory: string;
  task: string;
  solution: string;
};
export type Workshop = {
  lesson: string;
  title: string;
  brief: string;
  hint: string;
  fields: { label: string; options: string[] }[];
};
export type Unit = {
  notebook: {
    terms: [string, string][];
    caption: string;
    columns: string[];
    rows: string[][];
    prompt: string;
    why: string;
  };
  domain: number;
  prereq: string;
  diagram: { title: string; rows: string[][] };
  sections: UnitSection[];
  workshop: Workshop;
};
export type Lesson = {
  id: string;
  track: Track;
  title: string;
  objective: string;
  minutes: number;
  summary: string;
  source: string;
} & (
  | { unit: Unit }
  | {
      unit?: undefined;
      question: string;
      figure: string;
      context: string;
      theory: string;
      example: string;
    }
);
export type Lab = {
  id: Scenario;
  kind: string;
  title: string;
  minutes: number;
  brief: string;
  steps: string[];
  objective: string;
};
export type Question = {
  pick?: number;
  objective?: string;
  id: string;
  lesson: string;
  prompt: string;
  options: string[];
};
export type Exercise = {
  diagnosis?: number;
  lesson: string;
  title: string;
  brief: string;
  fields: { label: string; options: string[] }[];
  probes: string[];
};
export type ExerciseAttempt = {
  diagnosed?: boolean;
  id: string;
  lesson: string;
  contentVersion: number;
  values: number[];
  observations: Record<number, { result: string; ok: boolean }>;
  done: boolean;
};
export type Catalog = {
  exercises: Exercise[];
  cases: {
    id: string;
    lesson: string;
    kind: string;
    brief: string;
    options: string[];
  }[];
  version: number;
  lessons: Lesson[];
  labs: Lab[];
  questions: Question[];
};
export type Transcript = { shell: Shell; command: string; output: string; actor?: Actor; at?: number };
export type Attempt = {
  contentVersion: number;
  id: string;
  scenario: Scenario;
  cloud: Cloud;
  actor: Actor;
  shell: Shell;
  history: Transcript[];
  checks: Check[];
  hints: number;
  done: boolean;
  started: number;
};
export type Exam = {
  lesson?: string;
  contentVersion: number;
  id: string;
  track: Track;
  mode: "modulo" | "ensayo" | "unidad" | "integral" | "diagnostico" | "validacion";
  ids: string[];
  firstSeen?: string[];
  answers: Record<string, number | number[]>;
  deadline: number | null;
  finished: boolean;
  results: {
    id: string;
    correct: number;
    correctOptions?: number[];
    feedback: string[];
    hit: boolean;
  }[];
};
export type Profile = {
  pageChecks?: Record<string, {
    questionId: string;
    result?: { selected: number; correct: number; feedback: string[] };
  }>;
  workshopDrafts?: Record<string, { order: number[][]; values: number[]; guided: boolean }>;
  exercises?: ExerciseAttempt[];
  workshops?: Record<
    string,
    { values: number[]; checks: boolean[]; feedback: string[]; guided: boolean }
  >;
  decisions?: Record<string, { index: number; ok: boolean; why: string }>;
  read: string[];
  lastLesson: string | null;
  attempts: Attempt[];
  exams: Exam[];
  theme: "light" | "dark";
  version: number;
};
export const emptyProfile = (): Profile => ({
  read: [],
  lastLesson: null,
  attempts: [],
  exams: [],
  theme: "light",
  version: 0,
});
export type Action = {
  type:
    | "pageCheck"
    | "exerciseStart"
    | "exerciseApply"
    | "exerciseProbe"
    | "workshop"
    | "workshopEdit"
    | "theme"
    | "decision"
    | "open"
    | "read"
    | "lab"
    | "exam"
    | "answer"
    | "submit"
    | "actor"
    | "shell"
    | "command"
    | "operation"
    | "hint"
    | "grade";
  id?: string;
  value?: string;
  index?: number;
  optionIndex?: number;
  values?: number[];
  guided?: boolean;
  selected?: boolean;
  mode?: string;
  op?: import("./simulation.ts").Operation;
};
