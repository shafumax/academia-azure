import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { catalog, change } from "../packages/learning/learning.ts";
import { emptyProfile } from "../packages/model.ts";
import { courses } from "../packages/learning/courses.ts";
import { courseInfo } from "../packages/courses.ts";

// Simulación de primeras sesiones sin guardar datos de estudiantes.
const sources = new Set(JSON.stringify(catalog).match(/https:\/\/learn\.microsoft\.com\/[^"\\ ]+/g));
const strategies = ["primera", "última", "más larga", "más corta"];
function wins(q, strategy) {
  const correct = q.correctOptions ?? [q.answer];
  const order = q.options.map((_, i) => i);
  if (strategy === "última") order.reverse();
  if (strategy === "más larga" || strategy === "más corta") {
    const sign = strategy === "más larga" ? -1 : 1;
    order.sort((a,b) => sign * (q.options[a].length - q.options[b].length));
  }
  return Number(correct.every((i) => order.slice(0, correct.length).includes(i)));
}

for (const [track, course] of Object.entries(courses)) {
  const matrix = readFileSync(new URL("../docs/teoria/" + track + ".md", import.meta.url), "utf8");
  for (const url of matrix.match(/https:\/\/learn\.microsoft\.com\/[^) ]+/g)) sources.add(url);
  const bank = new Map([...course.questions, ...course.multiple].map((q) => [q.id, q]));
  const counts = courseInfo[track].distribution;
  const pools = course.finalPools;
  const seen = new Set();
  const expected = strategies.map(() => 0);
  const domains = pools.map(({single, multiple}, i) => {
    for (const [ids, quota] of [[single, counts[i] - 2], [multiple, 2]]) {
      assert.ok(ids.length >= quota);
      for (const id of ids) {
        const q = bank.get(id);
        assert.equal(course.units.find((l) => l.id === q.lesson)?.unit.domain, i + 1);
        assert.equal(q.options.length, q.feedback.length);
        assert.equal(seen.has(id), false);
        seen.add(id);
      }
      strategies.forEach((s, j) => {
        const hits = ids.reduce((n, id) => n + wins(bank.get(id), s), 0);
        expected[j] += quota * hits / ids.length;
      });
    }
    return single.length + "+" + multiple.length;
  });
  const drawn = new Set();
  for (let n = 0; n < 100; n++) {
    const p = emptyProfile();
    change(p, {type: "exam", mode: "integral", value: track});
    const {ids} = p.exams[0];
    assert.equal(new Set(ids).size, 40);
    assert.equal(ids.length, 40);
    for (const [i, pool] of pools.entries()) {
      assert.equal(ids.filter((id) => pool.single.includes(id)).length, counts[i]-2);
      assert.equal(ids.filter((id) => pool.multiple.includes(id)).length, 2);
    }
    ids.forEach((id) => drawn.add(id));
  }
  console.log(track, "banco simple+múltiple", domains, "vistos en 100 sorteos", drawn.size, "de", seen.size);
  console.log("Aciertos esperados sobre 40", Object.fromEntries(strategies.map((s,i) => [s,expected[i].toFixed(2)])));
}

if (process.argv.includes("--fuentes")) {
  const pending = [...sources];
  let redirected = 0;
  await Promise.all(Array.from({length: 4}, async () => {
    while (pending.length) {
      const url = pending.shift();
      try {
        const response = await fetch(url, {signal: AbortSignal.timeout(20000)});
        await response.body?.cancel();
        assert.equal(response.status, 200);
        if (response.redirected) {
          redirected++;
          console.log("Redirección", url, response.url);
        }
      } catch (error) {
        console.error(url, error.message);
        process.exitCode = 1;
      }
    }
  }));
  console.log(sources.size, "URL de Microsoft Learn comprobadas,", redirected, "redirecciones.");
}
