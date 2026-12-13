import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { courses } from "../packages/learning/courses.ts";
import { catalog, change } from "../packages/learning/learning.ts";
import { emptyProfile } from "../packages/model.ts";

for (const [exam, families, objectives] of [
  ["900", 11, 57],
  ["104", 15, 82],
] as const) {
  test(`AZ-${exam} · cada fila enlaza su decisión, caso, alternativas y simulacro en el dominio correcto`, () => {
    const track = `AZ-${exam}` as const;
    const course = courses[track];
    const rows = readFileSync(new URL(`../docs/teoria/${track}.md`, import.meta.url), "utf8")
      .split(/\r?\n/).filter((line) => /^\| \d/.test(line));
    const criteria = JSON.parse(readFileSync(
      new URL(`../content/es/az${exam}/criterios.json`, import.meta.url), "utf8",
    ));
    assert.deepEqual(Object.keys(criteria).sort(), rows.map((line) => line.split("|")[1].trim()).sort());
    const texts = new Set<string>();
    for (const lesson of course.units) {
      const unit = lesson.unit!;
      const pool = course.finalPools[unit.domain - 1];
      for (const s of unit.sections) {
        const row = rows.find((line) => line.startsWith("| " + s.id + " |"))!;
        const { title, text, source } = s.criterion;
        assert.ok(title && text && !texts.has(text), s.id);
        texts.add(text);
        assert.ok(row.includes("(" + s.source + ")") && row.includes("#clase/" + lesson.id + "/" + s.id + ")"), s.id);
        if (source) assert.equal(new URL(source).origin, "https://learn.microsoft.com");
        assert.equal(row.split("|")[6].trim(), source ? "[" + title + "](" + source + ")" : title, s.id);
        const questions = catalog.questions.filter((q) => q.lesson === lesson.id && q.objective === s.id);
        assert.equal(questions.filter((q) => pool.single.includes(q.id)).length, 1, s.id);
        const profile = emptyProfile();
        change(profile, { type: "pageCheck", id: s.id });
        change(profile, { type: "exam", mode: "unidad", value: track, id: lesson.id });
        const reading = profile.pageChecks![s.id].questionId;
        const final = profile.exams[0].ids.filter((id) => questions.some((q) => q.id === id));
        assert.equal(final.length, 1, s.id);
        assert.notEqual(final[0], reading);
        assert.ok(questions.some((q) => q.id === reading));
        for (const id of [reading, ...final]) {
          assert.ok(!pool.single.includes(id) && !pool.multiple.includes(id));
        }
      }
    }
    assert.equal(texts.size, objectives);
  });

  test(`AZ-${exam} conserva la cobertura curricular con teoría oficial`, () => {
    const file = new URL(`../docs/teoria/AZ-${exam}.md`, import.meta.url);
    const document = readFileSync(file, "utf8");
    const sections = document.split(/^## /m).slice(1);
    assert.equal(sections.length, families);
    let count = 0;
    sections.forEach((section, i) => {
      const rows = section.split(/\r?\n/).filter((line) => /^\| \d/.test(line));
      assert.ok(rows.length > 0);
      rows.forEach((line, j) => {
        const [id, topic, outcome, sources] = line.split("|").slice(1, 5).map((v) => v.trim());
        const ordinal = (n: number) => String(n + 1).padStart(2, "0");
        assert.equal(id, `${exam}.${ordinal(i)}.${ordinal(j)}`);
        assert.ok(topic && outcome);
        assert.match(sources, /\]\(https:\/\/learn\.microsoft\.com\//);
        count++;
      });
    });
    assert.equal(count, objectives);
  });
}
