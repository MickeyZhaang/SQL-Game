import initSqlJs from "sql.js";
import { domains as configuredDomains } from "../src/game/domains";
import { buildCase } from "../src/game/world/buildCase";
import type { Difficulty, ObjectiveFamily } from "../src/game/types";
import { isReadOnlyQuery, matchesExpected } from "../src/game/validation";

const expectedFamilyCounts: Record<Difficulty, number> = {
  easy: 5,
  medium: 6,
  hard: 6,
};
const expectedTopologyCount =
  configuredDomains.length +
  configuredDomains.filter((domain) => domain.topology === "operational")
    .length;

const SQL = await initSqlJs();
const modes: Difficulty[] = ["easy", "medium", "hard"];
const report: Record<
  string,
  {
    domains: number;
    families: number;
    projectionWidths: number[];
    runs: number;
    topologies: number;
  }
> = {};
const averageSolutionVariants = new Set<"raw" | "rounded">();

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
if (
  !matchesExpected([["North", "10"]], {
    values: [["North", 10]],
    order: "irrelevant",
  })
)
  throw new Error("Validation rejected equivalent numeric text.");
if (!isReadOnlyQuery("-- inspect the result\nSELECT 1"))
  throw new Error("A leading line comment blocked a read-only query.");
if (
  !isReadOnlyQuery(
    "/* inspect the result */\nWITH value AS (SELECT 1) SELECT * FROM value",
  )
)
  throw new Error("A leading block comment blocked a read-only query.");
if (isReadOnlyQuery("-- unsafe\nDELETE FROM records"))
  throw new Error("A leading comment bypassed read-only query validation.");

const aggregateFamilies = new Set<ObjectiveFamily>([
  "group-total",
  "group-average",
  "top-groups",
  "ranked-groups",
  "above-average",
  "filtered-total",
  "monthly-total",
]);

function tablePath(solution: string) {
  return [...solution.matchAll(/\b(?:FROM|JOIN)\s+(\w+)\s+t\d+/gi)].map(
    (match) => match[1],
  );
}

for (const mode of modes) {
  const domains = new Set<string>();
  const families = new Set<ObjectiveFamily>();
  const projectionWidths = new Set<number>();
  const topologies = new Set<string>();
  for (let index = 0; index < 240; index += 1) {
    const seed = `audit-${index}`;
    const generated = buildCase(seed, mode);
    const duplicate = buildCase(seed, mode);
    if (JSON.stringify(generated) !== JSON.stringify(duplicate))
      throw new Error(`${mode}:${seed} was not deterministic.`);

    for (const candidate of generated.candidates) {
      if (
        candidate.objective.answer.columns.length !== candidate.expectedColumns
      )
        throw new Error(
          `${mode}:${seed}:${candidate.objective.family} described the wrong number of columns.`,
        );
      if (
        candidate.objective.order === "required" &&
        !candidate.objective.answer.ordering
      )
        throw new Error(
          `${mode}:${seed}:${candidate.objective.family} omitted required ordering.`,
        );
      const answerText = candidate.objective.answer.columns.join(" ");
      if (
        candidate.solution.includes("_cents") ||
        /\b(?:amount|price)\b|in cents/i.test(
          `${candidate.objective.prompt} ${answerText}`,
        )
      )
        throw new Error(
          `${mode}:${seed}:${candidate.objective.family} retained legacy cost language.`,
        );
      if (aggregateFamilies.has(candidate.objective.family)) {
        const path = tablePath(candidate.solution);
        for (let pathIndex = 1; pathIndex < path.length; pathIndex += 1) {
          const source = path[pathIndex - 1];
          const target = path[pathIndex];
          if (
            !generated.world.relationships.some(
              (relationship) =>
                (relationship.fromTable === source &&
                  relationship.toTable === target) ||
                (relationship.fromTable === target &&
                  relationship.toTable === source),
            )
          )
            throw new Error(
              `${mode}:${seed}:${candidate.objective.family} joined unrelated ${source} and ${target} tables.`,
            );
        }
      }
    }

    domains.add(generated.world.caseId);
    topologies.add(
      generated.world.relationships
        .map(
          (relationship) =>
            `${relationship.fromTable}.${relationship.fromColumn}->${relationship.toTable}.${relationship.toColumn}`,
        )
        .sort()
        .join("|"),
    );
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
    if (selected.objective.family === "repair-missing-counts") {
      const expected = database.exec(selected.solution)[0];
      const starter = database.exec(selected.objective.starterQuery)[0];
      if (
        !expected ||
        !starter ||
        matchesExpected(starter.values, {
          values: expected.values,
          order: selected.objective.order,
        })
      )
        throw new Error(`${mode}:${seed} did not expose the repair bug.`);
    }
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
      const roundsAverage = selected.solution.includes("ROUND(AVG(");
      averageSolutionVariants.add(roundsAverage ? "rounded" : "raw");
      const alternativeSolution = roundsAverage
        ? selected.solution.replace(/ROUND\(AVG\(([^)]+)\), 2\)/, "AVG($1)")
        : selected.solution.replace(/AVG\(([^)]+)\)/, "ROUND(AVG($1), 2)");
      const alternative = database.exec(alternativeSolution)[0];
      if (
        !expected ||
        !alternative ||
        !matchesExpected(alternative.values, {
          values: expected.values,
          order: selected.objective.order,
          numericPrecision: selected.numericPrecision,
        })
      )
        throw new Error(`${mode}:${seed} rejected an average variant.`);
    }
    database.close();
    families.add(selected.objective.family);
    projectionWidths.add(selected.expectedColumns);
  }

  if (domains.size !== 12)
    throw new Error(`${mode} reached ${domains.size} of 12 domains.`);
  if (families.size !== expectedFamilyCounts[mode])
    throw new Error(
      `${mode} reached ${families.size} of ${expectedFamilyCounts[mode]} families.`,
    );
  if (topologies.size !== expectedTopologyCount)
    throw new Error(
      `${mode} reached ${topologies.size} of ${expectedTopologyCount} topology variants.`,
    );
  report[mode] = {
    runs: 240,
    domains: domains.size,
    families: families.size,
    projectionWidths: [...projectionWidths].sort((left, right) => left - right),
    topologies: topologies.size,
  };
}

if (averageSolutionVariants.size !== 2)
  throw new Error("Seeded generation omitted an average solution variant.");

process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
