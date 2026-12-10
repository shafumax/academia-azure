import test from "node:test";
import assert from "node:assert/strict";
import { catalog, change } from "../packages/learning/learning.ts";
import { emptyProfile } from "../packages/model.ts";

for (const [lesson, insufficient, unsafe, solution, alternative] of [
  ["az104-04", [1, 0], [2, 2], [1, 1], [1, 1]],
  ["az104-10", [1, 0], [0, 1], [1, 1], [1, 1]],
  ["az104-12", [0, 1, 1], [1, 0, 0], [1, 1, 1], [2, 1, 1]],
  ["az104-15", [1, 0], [1, 1], [1, 2], [1, 2]],
] as const) {
  test(
    lesson + " exige comprobar la reparación y mantener las restricciones",
    () => {
      const p = emptyProfile();
      const start = () => change(p, { type: "exerciseStart", value: lesson });
      start();
      start();
      assert.equal(p.exercises!.length, 1);
      const attempt = p.exercises![0];
      const exercise = catalog.exercises.find((x) => x.lesson === lesson)!;
      const probe = (index: number) =>
        change(p, {
          type: "exerciseProbe",
          id: attempt.id,
          value: lesson,
          index,
        });
      const apply = (values: readonly number[]) =>
        change(p, {
          type: "exerciseApply",
          id: attempt.id,
          value: lesson,
          values: [...values],
        });
      assert.throws(() => apply([99]));
      assert.throws(() => probe(99));
      for (const settings of [insufficient, unsafe]) {
        apply(settings);
        exercise.probes.forEach((_, i) => probe(i));
        assert.ok(!attempt.done);
        assert.ok(Object.values(attempt.observations).some((o) => !o.ok));
      }
      apply(solution);
      assert.deepEqual(attempt.observations, {});
      probe(0);
      assert.ok(!attempt.done);
      apply(solution);
      assert.equal(Object.keys(attempt.observations).length, 1);
      exercise.probes.forEach((_, i) => probe(i));
      assert.ok(attempt.done);
      start();
      const next = p.exercises![1];
      assert.notEqual(next.id, attempt.id);
      assert.equal(next.contentVersion, catalog.version);
      assert.deepEqual(next.observations, {});
      assert.throws(() => apply(unsafe));
      change(p, {
        type: "exerciseApply",
        id: next.id,
        value: lesson,
        values: [...alternative],
      });
      exercise.probes.forEach((_, i) =>
        change(p, {
          type: "exerciseProbe",
          id: next.id,
          value: lesson,
          index: i,
        }),
      );
      assert.ok(next.done);
    },
  );
}
