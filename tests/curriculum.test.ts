import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

for (const [exam, families, objectives] of [
  ["900", 11, 57],
  ["104", 15, 82],
] as const) {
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
