import operations from "../../content/es/az104/operaciones.json" with { type: "json" };
import type { Action, Exercise, Profile } from "../model.ts";

type Probe = {
  label: string;
  yes: string;
  no: string;
  expected: boolean;
  when: (number[] | null)[][];
};
type Scenario = Omit<Exercise, "probes"> & { probes: Probe[] };
const scenarios = operations as Scenario[];
export const exercises: Exercise[] = scenarios.map(
  ({ probes, ...scenario }) => ({
    ...scenario,
    probes: probes.map((p) => p.label),
  }),
);

export function runExercise(
  profile: Profile,
  action: Action,
  contentVersion: number,
) {
  const scenario = scenarios.find((s) => s.lesson === action.value);
  if (!scenario) throw Error("Ejercicio desconocido.");
  const history = (profile.exercises ??= []);
  if (action.type === "exerciseStart") {
    const latest = history.findLast((a) => a.lesson === scenario.lesson);
    if (latest && !latest.done) return;
    history.push({
      id: crypto.randomUUID(),
      lesson: scenario.lesson,
      contentVersion,
      values: scenario.fields.map(() => 0),
      observations: {},
      done: false,
    });
    return;
  }
  const attempt = history.find(
    (a) => a.id === action.id && a.lesson === scenario.lesson,
  );
  if (!attempt || attempt.done) throw Error("Abrí un ensayo activo.");
  if (action.type === "exerciseApply") {
    if (scenario.diagnosis !== undefined && !attempt.diagnosed)
      throw Error("Primero reproducí el incidente con la prueba inicial.");
    const values = action.values;
    if (
      !values ||
      !Array.isArray(values) ||
      values.length !== scenario.fields.length ||
      !scenario.fields.every(
        (f, i) =>
          Number.isInteger(values[i]) &&
          values[i] >= 0 &&
          values[i] < f.options.length,
      )
    )
      throw Error("Configuración inválida.");
    if (values.some((v, i) => v !== attempt.values[i])) {
      attempt.values = [...values];
      attempt.observations = {};
    }
    return;
  }
  const index = action.index;
  if (
    index === undefined ||
    !Number.isInteger(index) ||
    !scenario.probes[index]
  )
    throw Error("Sonda desconocida.");
  const probe = scenario.probes[index];
  const outcome = probe.when.some((rule) =>
    rule.every(
      (allowed, i) => allowed === null || allowed.includes(attempt.values[i]),
    ),
  );
  attempt.observations[index] = {
    result: outcome ? probe.yes : probe.no,
    ok: outcome === probe.expected,
  };
  if (scenario.diagnosis === index && outcome !== probe.expected)
    attempt.diagnosed = true;
  attempt.done = scenario.probes.every((_, i) => attempt.observations[i]?.ok);
}
