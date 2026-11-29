import initSqlJs from "sql.js";
import { buildCase } from "../src/game/generator";
import type { Difficulty, ObjectiveFamily } from "../src/game/types";
import { matchesExpected } from "../src/game/validation";

const expectedFamilyCounts: Record<Difficulty, number> = {
  easy: 5,
  medium: 6,
  hard: 6,
};

const SQL = await initSqlJs();
const modes: Difficulty[] = ["easy", "medium", "hard"];
const report: Record<
  string,
  { domains: number; families: number; runs: number }
> = {};

const precisionExpectation = {
  values: [["North", 10.24]],
  order: "irrelevant" as const,
  numericPrecision: [{ column: 1, decimalPlaces: 2 }],
};
if (!matchesExpected([["North", 10.239]], precisionExpectation))
  throw new Error("Numeric precision rejected an equivalent raw average.");
if (!matchesExpected([["North", "10.24"]], precisionExpectation))
  throw new Error(
    "Numeric precision rejected an equivalent formatted average.",
  );
if (matchesExpected([["North", 10.25]], precisionExpectation))
  throw new Error("Numeric precision accepted an incorrect average.");

for (const mode of modes) {
  const domains = new Set<string>();
  const families = new Set<ObjectiveFamily>();
  for (let index = 0; index < 240; index += 1) {
    const seed = `audit-${index}`;
    const generated = buildCase(seed, mode);
    const duplicate = buildCase(seed, mode);
    if (JSON.stringify(generated) !== JSON.stringify(duplicate))
      throw new Error(`${mode}:${seed} was not deterministic.`);

    domains.add(generated.world.caseId);
    const database = new SQL.Database();
    for (const load of generated.loads) {
      database.run(load.create);
      const statement = database.prepare(load.insert);
      for (const row of load.rows) statement.run(row);
      statement.free();
    }

    const selected = generated.candidates.slice(0, 12).find((candidate) => {
      try {
        const result = database.exec(candidate.solution)[0];
        return Boolean(
          result &&
          result.columns.length === candidate.expectedColumns &&
          result.values.length >= candidate.minimumRows &&
          result.values.length <= candidate.maximumRows,
        );
      } catch {
        return false;
      }
    });
    if (!selected) throw new Error(`${mode}:${seed} had no valid objective.`);
    if (selected.objective.family !== generated.candidates[0].objective.family)
      throw new Error(`${mode}:${seed} fell back to another family.`);
    if (
      (selected.objective.family === "missing-related" ||
        selected.objective.family === "no-matching-related") &&
      !selected.solution.includes("NOT EXISTS")
    )
      throw new Error(`${mode}:${seed} used an unsafe absence query.`);
    if (selected.objective.family === "group-average") {
      if (
        !selected.objective.prompt.includes("compared to two decimal places") ||
        selected.numericPrecision?.[0]?.column !== 1 ||
        selected.numericPrecision[0].decimalPlaces !== 2
      )
        throw new Error(
          `${mode}:${seed} omitted its average precision policy.`,
        );
      const expected = database.exec(selected.solution)[0];
      const unrounded = database.exec(
        selected.solution.replace(/ROUND\(AVG\(([^)]+)\), 2\)/, "AVG($1)"),
      )[0];
      if (
        !expected ||
        !unrounded ||
        !matchesExpected(unrounded.values, {
          values: expected.values,
          order: selected.objective.order,
          numericPrecision: selected.numericPrecision,
        })
      )
        throw new Error(`${mode}:${seed} rejected an unrounded average.`);
    }
    database.close();
    families.add(selected.objective.family);
  }

  if (domains.size !== 12)
    throw new Error(`${mode} reached ${domains.size} of 12 domains.`);
  if (families.size !== expectedFamilyCounts[mode])
    throw new Error(
      `${mode} reached ${families.size} of ${expectedFamilyCounts[mode]} families.`,
    );
  report[mode] = { runs: 240, domains: domains.size, families: families.size };
}

process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
