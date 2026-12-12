import type { Exam, Question } from "../model.ts";

export function answerState(answer: number | number[] | undefined, pick?: number) {
  if (answer === undefined || (Array.isArray(answer) && !answer.length)) return "omitted";
  if (Array.isArray(answer) && answer.length !== pick) return "partial";
  return "complete";
}

export function lessonEvidence(exams: Exam[], questions: Question[]) {
  const byId = new Map(questions.map((q) => [q.id, q]));
  const lessons = new Map<string, { complete: number; hits: number; partial: number; omitted: number }>();
  for (const exam of exams) {
    if (!exam.finished) continue;
    for (const result of exam.results) {
      const q = byId.get(result.id);
      if (!q) continue;
      const counts = lessons.get(q.lesson) ?? { complete: 0, hits: 0, partial: 0, omitted: 0 };
      const state = answerState(exam.answers[q.id], q.pick);
      counts[state]++;
      if (state === "complete" && result.hit) counts.hits++;
      lessons.set(q.lesson, counts);
    }
  }
  return lessons;
}
