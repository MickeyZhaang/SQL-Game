import type { DomainSpec, TableSpec } from "./domains";
import { choose, hash, integer, randomFor, shuffle } from "./random";
import type { Difficulty, ObjectiveFamily } from "./types";
import { generationVersion } from "./types";
import {
  answer,
  candidate,
  columnLabel,
  columnsOfKind,
  describeColumns,
  literal,
  measureLabel,
  projection,
  projectionLabels,
  selectList,
  tableByName,
  valuesFor,
} from "./questions/helpers";
import { hasSingleTargetPerSource, joinPlan } from "./questions/relationships";

export type { DatasetTable, ObjectiveCandidate } from "./questions/types";
import type { DatasetTable } from "./questions/types";

const familiesByDifficulty: Record<Difficulty, readonly ObjectiveFamily[]> = {
  easy: [
    "filter",
    "range-filter",
    "distinct-values",
    "related-filter",
    "top-records",
  ],
  medium: [
    "group-total",
    "group-average",
    "relation-count",
    "top-groups",
    "threshold-groups",
    "filtered-total",
  ],
  hard: [
    "missing-related",
    "no-matching-related",
    "monthly-total",
    "repair-missing-counts",
    "latest-per-group",
    "above-average",
  ],
};

export function familyForSeed(seed: string, mode: Difficulty) {
  const families = familiesByDifficulty[mode];
  return families[
    hash(`${seed}:${generationVersion}:${mode}:family`) % families.length
  ];
}

export function buildObjectiveCandidates(
  seed: string,
  mode: Difficulty,
  domain: DomainSpec,
  dataset: readonly DatasetTable[],
) {
  const families = familiesByDifficulty[mode];
  const preferred = familyForSeed(seed, mode);
  const remainingFamilies = families.filter((family) => family !== preferred);
  const familyOrder = [
    preferred,
    ...shuffle(
      randomFor(`${seed}:${generationVersion}:${mode}:family-order`),
      remainingFamilies,
    ),
  ];
  return familyOrder.flatMap((family) => {
    const candidates = buildFamily(family, seed, mode, domain, dataset);
    return shuffle(
      randomFor(`${seed}:${generationVersion}:${family}:candidate-order`),
      candidates,
    );
  });
}

function buildFamily(
  family: ObjectiveFamily,
  seed: string,
  mode: Difficulty,
  domain: DomainSpec,
  dataset: readonly DatasetTable[],
) {
  const random = randomFor(`${seed}:${generationVersion}:${family}:parameters`);
  const categories = columnsOfKind(domain, "category");
  const measures = columnsOfKind(domain, "measure");
  const dates = columnsOfKind(domain, "date");
  const tables = domain.tables;

  if (family === "filter")
    return categories.flatMap((reference) => {
      const value = choose(random, valuesFor(dataset, reference));
      if (value === undefined) return [];
      const display = reference.table.displayColumn;
      const plan = withOptionalContext(
        seed,
        family,
        reference.table,
        reference.table.name,
        [display, reference.column.name],
        [
          { expression: display, label: columnLabel(reference.table, display) },
          {
            expression: reference.column.name,
            label: reference.column.label,
          },
        ],
      );
      return [
        candidate(
          seed,
          mode,
          family,
          `Filter ${reference.table.plural}`,
          `Return ${describeColumns(projectionLabels(plan))} for every ${reference.table.singular} where ${reference.column.label} is ${String(value)}.`,
          `SELECT ${selectList(plan)} FROM ${reference.table.name} WHERE ${reference.column.name} = ${literal(value)};`,
          plan.fields.length,
          answer(
            projectionLabels(plan),
            `One row per matching ${reference.table.singular}.`,
          ),
        ),
      ];
    });

  if (family === "top-records")
    return measures.map((reference) => {
      const limit = integer(random, 3, 7);
      const display = reference.table.displayColumn;
      const plan = withOptionalContext(
        seed,
        family,
        reference.table,
        reference.table.name,
        [display, reference.column.name],
        [
          { expression: display, label: columnLabel(reference.table, display) },
          {
            expression: reference.column.name,
            label: measureLabel(reference),
          },
        ],
      );
      return candidate(
        seed,
        mode,
        family,
        `Inspect the largest ${reference.table.plural}`,
        `Return ${describeColumns(projectionLabels(plan))} for the ${limit} ${reference.table.plural} with the highest ${measureLabel(reference)}.`,
        `SELECT ${selectList(plan)} FROM ${reference.table.name} ORDER BY ${reference.column.name} DESC, ${display} ASC LIMIT ${limit};`,
        plan.fields.length,
        answer(
          projectionLabels(plan),
          `One row per selected ${reference.table.singular}; return exactly ${limit} rows.`,
          `Highest ${measureLabel(reference)} first; ties by ${columnLabel(reference.table, display)} ascending.`,
        ),
        "required",
      );
    });

  if (family === "range-filter")
    return measures.flatMap((reference) => {
      const values = valuesFor(dataset, reference)
        .filter((value): value is number => typeof value === "number")
        .sort((left, right) => left - right);
      if (!values.length) return [];
      const useUpperRange = random() >= 0.5;
      const threshold =
        values[Math.floor(values.length * (useUpperRange ? 0.7 : 0.3))];
      const operator = useUpperRange ? ">=" : "<=";
      const display = reference.table.displayColumn;
      const plan = withOptionalContext(
        seed,
        family,
        reference.table,
        reference.table.name,
        [display, reference.column.name],
        [
          { expression: display, label: columnLabel(reference.table, display) },
          {
            expression: reference.column.name,
            label: measureLabel(reference),
          },
        ],
      );
      return [
        candidate(
          seed,
          mode,
          family,
          `Inspect ${reference.table.plural} by ${measureLabel(reference)}`,
          `Return ${describeColumns(projectionLabels(plan))} for every ${reference.table.singular} where ${measureLabel(reference)} is ${operator === ">=" ? "at least" : "at most"} ${threshold}.`,
          `SELECT ${selectList(plan)} FROM ${reference.table.name} WHERE ${reference.column.name} ${operator} ${threshold};`,
          plan.fields.length,
          answer(
            projectionLabels(plan),
            `One row per matching ${reference.table.singular}.`,
          ),
        ),
      ];
    });

  if (family === "distinct-values")
    return categories.map((reference) =>
      candidate(
        seed,
        mode,
        family,
        `Inventory ${reference.column.label} values`,
        `Return each distinct ${reference.column.label} found in ${reference.table.plural}, alphabetically.`,
        `SELECT DISTINCT ${reference.column.name} FROM ${reference.table.name} ORDER BY ${reference.column.name};`,
        1,
        answer(
          [reference.column.label],
          `One row per distinct ${reference.column.label}.`,
          `${reference.column.label} ascending alphabetically.`,
        ),
        "required",
      ),
    );

  if (family === "related-filter")
    return categories.flatMap((reference) =>
      tables.flatMap((target) => {
        if (target.name === reference.table.name) return [];
        const join = renderedJoin(
          seed,
          family,
          domain,
          reference.table.name,
          target.name,
        );
        if (!join) return [];
        const value = choose(random, valuesFor(dataset, reference));
        if (value === undefined) return [];
        const sourceAlias = join.aliases.get(reference.table.name);
        const targetAlias = join.aliases.get(target.name);
        if (!sourceAlias || !targetAlias) return [];
        return [
          candidate(
            seed,
            mode,
            family,
            `Trace related ${reference.table.plural}`,
            `Return the ${columnLabel(reference.table, reference.table.displayColumn)}, ${columnLabel(target, target.displayColumn)}, and ${reference.column.label} for each matching relationship where ${reference.column.label} is ${String(value)}.`,
            `SELECT ${sourceAlias}.${reference.table.displayColumn}, ${targetAlias}.${target.displayColumn}, ${sourceAlias}.${reference.column.name} ${join.from} WHERE ${sourceAlias}.${reference.column.name} = ${literal(value)};`,
            3,
            answer(
              [
                columnLabel(reference.table, reference.table.displayColumn),
                columnLabel(target, target.displayColumn),
                reference.column.label,
              ],
              `One row per matching relationship between a ${reference.table.singular} and a ${target.singular}; repeated entities are valid when they participate in multiple relationships.`,
            ),
          ),
        ];
      }),
    );

  if (family === "group-total" || family === "group-average")
    return measures.flatMap((measureReference) =>
      categories.flatMap((categoryReference) => {
        if (
          !hasSingleTargetPerSource(
            domain,
            measureReference.table.name,
            categoryReference.table.name,
          )
        )
          return [];
        const join = renderedJoin(
          seed,
          family,
          domain,
          measureReference.table.name,
          categoryReference.table.name,
        );
        if (!join) return [];
        const measureAlias = join.aliases.get(measureReference.table.name);
        const categoryAlias = join.aliases.get(categoryReference.table.name);
        if (!measureAlias || !categoryAlias) return [];
        const roundsAverage =
          randomFor(`${seed}:${generationVersion}:group-average:rounding`)() >=
          0.5;
        const expression =
          family === "group-total"
            ? `SUM(${measureAlias}.${measureReference.column.name})`
            : roundsAverage
              ? `ROUND(AVG(${measureAlias}.${measureReference.column.name}), 2)`
              : `AVG(${measureAlias}.${measureReference.column.name})`;
        const noun = family === "group-total" ? "total" : "average";
        const precisionNote =
          family === "group-average"
            ? " Average values are compared to two decimal places; rounding in your query is optional."
            : "";
        const plan = withOptionalAggregate(
          seed,
          family,
          `${measureReference.table.name}:${categoryReference.table.name}`,
          [
            {
              expression: `${categoryAlias}.${categoryReference.column.name}`,
              label: categoryReference.column.label,
            },
            { expression, label: `${noun} ${measureLabel(measureReference)}` },
          ],
          `COUNT(${measureAlias}.id)`,
          `${measureReference.table.singular} count`,
        );
        return [
          candidate(
            seed,
            mode,
            family,
            `Compare ${measureReference.table.plural} by ${categoryReference.column.label}`,
            `Return ${describeColumns(projectionLabels(plan))} for each ${categoryReference.column.label} represented by matching ${measureReference.table.plural}.${precisionNote}`,
            `SELECT ${selectList(plan)} ${join.from} GROUP BY ${categoryAlias}.${categoryReference.column.name};`,
            plan.fields.length,
            answer(
              projectionLabels(plan),
              `One row per ${categoryReference.column.label} represented by at least one matching ${measureReference.table.singular}. Each ${measureReference.table.singular} contributes once.`,
              undefined,
              family === "group-average"
                ? [
                    "Average values are compared to two decimal places; SQL-side rounding is optional.",
                  ]
                : undefined,
            ),
            "irrelevant",
            family === "group-average"
              ? [{ column: 1, decimalPlaces: 2 }]
              : undefined,
          ),
        ];
      }),
    );

  if (family === "relation-count" || family === "threshold-groups")
    return domain.relationships.map((relationship) => {
      const parent = tableByName(domain, relationship.parentTable);
      const child = tableByName(domain, relationship.childTable);
      const join = joinPlan(domain, parent.name, child.name, "LEFT JOIN");
      if (!join) throw new Error("A declared relationship has no join path.");
      const parentAlias = join.aliases.get(parent.name);
      const childAlias = join.aliases.get(child.name);
      if (!parentAlias || !childAlias)
        throw new Error("A declared relationship has incomplete aliases.");
      const threshold = integer(random, 2, 4);
      const having =
        family === "threshold-groups"
          ? ` HAVING COUNT(${childAlias}.id) >= ${threshold}`
          : "";
      const prompt =
        family === "threshold-groups"
          ? `Return the ${columnLabel(parent, parent.displayColumn)} and related ${child.singular} count for each ${parent.singular} whose count is at least ${threshold}.`
          : `Return the ${columnLabel(parent, parent.displayColumn)} and related ${child.singular} count for each ${parent.singular}, including ${parent.plural} with none.`;
      return candidate(
        seed,
        mode,
        family,
        family === "threshold-groups"
          ? `Find busy ${parent.plural}`
          : `Measure ${child.singular} coverage`,
        prompt,
        `SELECT ${parentAlias}.${parent.displayColumn}, COUNT(${childAlias}.id) ${join.from} GROUP BY ${parentAlias}.id${having};`,
        2,
        answer(
          [
            columnLabel(parent, parent.displayColumn),
            `${child.singular} count`,
          ],
          family === "threshold-groups"
            ? `One row per ${parent.singular} with at least ${threshold} related ${child.plural}; count each related ${child.singular} once.`
            : `One row per ${parent.singular}, including those with no related ${child.plural}; count each related ${child.singular} once.`,
        ),
      );
    });

  if (family === "filtered-total")
    return measures.flatMap((measureReference) =>
      categories.flatMap((categoryReference) => {
        if (
          !hasSingleTargetPerSource(
            domain,
            measureReference.table.name,
            categoryReference.table.name,
          )
        )
          return [];
        const join = renderedJoin(
          seed,
          family,
          domain,
          measureReference.table.name,
          categoryReference.table.name,
        );
        const value = choose(random, valuesFor(dataset, categoryReference));
        if (!join || value === undefined) return [];
        const measureAlias = join.aliases.get(measureReference.table.name);
        const categoryAlias = join.aliases.get(categoryReference.table.name);
        if (!measureAlias || !categoryAlias) return [];
        return [
          candidate(
            seed,
            mode,
            family,
            `Total filtered ${measureReference.table.plural}`,
            `Return the total ${measureLabel(measureReference)} for ${measureReference.table.plural} where ${categoryReference.column.label} is ${String(value)}. Count each ${measureReference.table.singular} once.`,
            `SELECT SUM(${measureAlias}.${measureReference.column.name}) ${join.from} WHERE ${categoryAlias}.${categoryReference.column.name} = ${literal(value)};`,
            1,
            answer(
              [`total ${measureLabel(measureReference)}`],
              `One summary row. Include each qualifying ${measureReference.table.singular} once.`,
            ),
          ),
        ];
      }),
    );

  if (
    family === "top-groups" ||
    family === "ranked-groups" ||
    family === "above-average"
  )
    return measures.flatMap((measureReference) =>
      tables.flatMap((target) => {
        if (target.name === measureReference.table.name) return [];
        if (
          !hasSingleTargetPerSource(
            domain,
            measureReference.table.name,
            target.name,
          )
        )
          return [];
        const join = renderedJoin(
          seed,
          family,
          domain,
          measureReference.table.name,
          target.name,
        );
        if (!join) return [];
        const measureAlias = join.aliases.get(measureReference.table.name);
        const targetAlias = join.aliases.get(target.name);
        if (!measureAlias || !targetAlias) return [];
        const limit = integer(random, 3, 6);
        const totals = `SELECT ${targetAlias}.${target.displayColumn} AS label, SUM(${measureAlias}.${measureReference.column.name}) AS total ${join.from} GROUP BY ${targetAlias}.id`;
        if (family === "top-groups") {
          const plan = withOptionalAggregate(
            seed,
            family,
            `${measureReference.table.name}:${target.name}`,
            [
              {
                expression: "label",
                label: columnLabel(target, target.displayColumn),
              },
              {
                expression: "total",
                label: `total ${measureLabel(measureReference)}`,
              },
            ],
            "record_count",
            `${measureReference.table.singular} count`,
          );
          const projectedTotals = `SELECT ${targetAlias}.${target.displayColumn} AS label, SUM(${measureAlias}.${measureReference.column.name}) AS total, COUNT(${measureAlias}.id) AS record_count ${join.from} GROUP BY ${targetAlias}.id`;
          return [
            candidate(
              seed,
              mode,
              family,
              `Find the largest ${target.plural}`,
              `Return ${describeColumns(projectionLabels(plan))} for the ${limit} ${target.plural} with the highest totals.`,
              `WITH totals AS (${projectedTotals}) SELECT ${selectList(plan)} FROM totals ORDER BY total DESC, label ASC LIMIT ${limit};`,
              plan.fields.length,
              answer(
                projectionLabels(plan),
                `One row per selected ${target.singular}; only ${target.plural} with at least one related ${measureReference.table.singular} are considered. Return exactly ${limit} rows.`,
                `Highest total first; ties by ${columnLabel(target, target.displayColumn)} ascending.`,
              ),
              "required",
            ),
          ];
        }
        if (family === "ranked-groups")
          return [
            candidate(
              seed,
              mode,
              family,
              `Rank ${target.plural}`,
              `Return the ${columnLabel(target, target.displayColumn)}, total ${measureLabel(measureReference)}, and position for the ${limit} ${target.plural} with the highest totals. Positions start at 1 and remain unique when totals tie.`,
              `WITH totals AS (${totals}) SELECT label, total, ROW_NUMBER() OVER (ORDER BY total DESC, label ASC) AS position FROM totals ORDER BY position LIMIT ${limit};`,
              3,
              answer(
                [
                  columnLabel(target, target.displayColumn),
                  `total ${measureLabel(measureReference)}`,
                  "position",
                ],
                `One row per selected ${target.singular}; only ${target.plural} with at least one related ${measureReference.table.singular} are considered. Return exactly ${limit} rows.`,
                `Highest total first; ties by ${columnLabel(target, target.displayColumn)} ascending. Position is ROW_NUMBER order starting at 1.`,
              ),
              "required",
            ),
          ];
        return [
          candidate(
            seed,
            mode,
            family,
            `Find above-average ${target.plural}`,
            `Return the ${columnLabel(target, target.displayColumn)} and total ${measureLabel(measureReference)} for each ${target.singular} whose total is above the average among ${target.plural} with at least one related ${measureReference.table.singular}.`,
            `WITH totals AS (${totals}) SELECT label, total FROM totals WHERE total > (SELECT AVG(total) FROM totals) ORDER BY total DESC, label ASC;`,
            2,
            answer(
              [
                columnLabel(target, target.displayColumn),
                `total ${measureLabel(measureReference)}`,
              ],
              `One row per qualifying ${target.singular}. The comparison population includes only ${target.plural} with at least one related ${measureReference.table.singular}.`,
              `Highest total first; ties by ${columnLabel(target, target.displayColumn)} ascending.`,
            ),
            "required",
          ),
        ];
      }),
    );

  if (family === "missing-related")
    return domain.relationships.map((relationship) => {
      const parent = tableByName(domain, relationship.parentTable);
      const child = tableByName(domain, relationship.childTable);
      return candidate(
        seed,
        mode,
        family,
        `Find ${parent.plural} without ${child.plural}`,
        `Return the ${columnLabel(parent, parent.displayColumn)} of every ${parent.singular} with no related ${child.plural}.`,
        `SELECT p.${parent.displayColumn} FROM ${parent.name} p WHERE NOT EXISTS (SELECT 1 FROM ${child.name} c WHERE c.${relationship.childColumn} = p.${relationship.parentColumn});`,
        1,
        answer(
          [columnLabel(parent, parent.displayColumn)],
          `One row per ${parent.singular} with no related ${child.plural}.`,
        ),
      );
    });

  if (family === "repair-missing-counts")
    return domain.relationships.flatMap((relationship) => {
      const parent = tableByName(domain, relationship.parentTable);
      const child = tableByName(domain, relationship.childTable);
      const parentData = dataset.find((table) => table.name === parent.name);
      const childData = dataset.find((table) => table.name === child.name);
      if (!parentData || !childData) return [];
      const parentIdIndex = parentData.columns.indexOf(
        relationship.parentColumn,
      );
      const childKeyIndex = childData.columns.indexOf(relationship.childColumn);
      if (parentIdIndex < 0 || childKeyIndex < 0) return [];
      const relatedIds = new Set(
        childData.rows.map((row) => row[childKeyIndex]),
      );
      if (!parentData.rows.some((row) => !relatedIds.has(row[parentIdIndex])))
        return [];
      const fields = `p.${parent.displayColumn}, COUNT(c.id)`;
      const join = `${parent.name} p JOIN ${child.name} c ON c.${relationship.childColumn} = p.${relationship.parentColumn}`;
      const grouping = "GROUP BY p.id";
      const result = candidate(
        seed,
        mode,
        family,
        `Fix ${child.singular} counts`,
        `Fix the query to return the ${columnLabel(parent, parent.displayColumn)} and related ${child.singular} count for every ${parent.singular}, including those with no related ${child.plural}.`,
        `SELECT ${fields} FROM ${parent.name} p LEFT JOIN ${child.name} c ON c.${relationship.childColumn} = p.${relationship.parentColumn} ${grouping};`,
        2,
        answer(
          [
            columnLabel(parent, parent.displayColumn),
            `${child.singular} count`,
          ],
          `One row per ${parent.singular}, including those with no related ${child.plural}; count each related ${child.singular} once.`,
        ),
      );
      result.objective.starterQuery = `SELECT ${fields} FROM ${join} ${grouping};`;
      return [result];
    });

  if (family === "no-matching-related")
    return categories.flatMap((reference) =>
      tables.flatMap((target) => {
        if (target.name === reference.table.name) return [];
        const join = renderedJoin(
          seed,
          family,
          domain,
          reference.table.name,
          target.name,
        );
        if (!join) return [];
        const categoryAlias = join.aliases.get(reference.table.name);
        const targetAlias = join.aliases.get(target.name);
        const value = choose(random, valuesFor(dataset, reference));
        if (!categoryAlias || !targetAlias || value === undefined) return [];
        return [
          candidate(
            seed,
            mode,
            family,
            `Find ${target.plural} without matching ${reference.table.plural}`,
            `Return the ${columnLabel(target, target.displayColumn)} of every ${target.singular} with no related ${reference.table.plural} where ${reference.column.label} is ${String(value)}.`,
            `SELECT target.${target.displayColumn} FROM ${target.name} target WHERE NOT EXISTS (SELECT 1 ${join.from} WHERE ${targetAlias}.id = target.id AND ${categoryAlias}.${reference.column.name} = ${literal(value)});`,
            1,
            answer(
              [columnLabel(target, target.displayColumn)],
              `One row per ${target.singular} with no related ${reference.table.plural} whose ${reference.column.label} is ${String(value)}.`,
            ),
          ),
        ];
      }),
    );

  if (family === "monthly-total")
    return measures.flatMap((measureReference) =>
      dates.flatMap((dateReference) => {
        if (
          !hasSingleTargetPerSource(
            domain,
            measureReference.table.name,
            dateReference.table.name,
          )
        )
          return [];
        const join = renderedJoin(
          seed,
          family,
          domain,
          measureReference.table.name,
          dateReference.table.name,
        );
        if (!join) return [];
        const measureAlias = join.aliases.get(measureReference.table.name);
        const dateAlias = join.aliases.get(dateReference.table.name);
        if (!measureAlias || !dateAlias) return [];
        return [
          candidate(
            seed,
            mode,
            family,
            `Establish the monthly ${measureReference.column.label} trend`,
            `Return each month represented in ${dateReference.column.label} as YYYY-MM and its total ${measureLabel(measureReference)}, in chronological order.`,
            `SELECT substr(${dateAlias}.${dateReference.column.name}, 1, 7) AS month, SUM(${measureAlias}.${measureReference.column.name}) AS total ${join.from} GROUP BY month ORDER BY month;`,
            2,
            answer(
              ["month (YYYY-MM)", `total ${measureLabel(measureReference)}`],
              `One row per month represented by at least one matching ${measureReference.table.singular}. Each ${measureReference.table.singular} contributes once.`,
              "Month ascending chronologically.",
              ["Month must be returned as a YYYY-MM text value."],
            ),
            "required",
          ),
        ];
      }),
    );

  if (family === "latest-per-group")
    return dates.flatMap((dateReference) =>
      tables.flatMap((target) => {
        if (target.name === dateReference.table.name) return [];
        if (
          !hasSingleTargetPerSource(
            domain,
            dateReference.table.name,
            target.name,
          )
        )
          return [];
        const join = renderedJoin(
          seed,
          family,
          domain,
          dateReference.table.name,
          target.name,
        );
        if (!join) return [];
        const dateAlias = join.aliases.get(dateReference.table.name);
        const targetAlias = join.aliases.get(target.name);
        if (!dateAlias || !targetAlias) return [];
        const sourceDisplay = dateReference.table.displayColumn;
        return [
          candidate(
            seed,
            mode,
            family,
            `Find the latest ${dateReference.table.singular} per ${target.singular}`,
            `Return the ${columnLabel(target, target.displayColumn)}, latest related ${columnLabel(dateReference.table, sourceDisplay)}, and ${dateReference.column.label} for each ${target.singular}. If dates tie, choose the greatest ${columnLabel(dateReference.table, sourceDisplay)}.`,
            `WITH ranked AS (SELECT ${targetAlias}.${target.displayColumn} AS group_label, ${dateAlias}.${sourceDisplay} AS item_label, ${dateAlias}.${dateReference.column.name} AS item_date, ROW_NUMBER() OVER (PARTITION BY ${targetAlias}.id ORDER BY ${dateAlias}.${dateReference.column.name} DESC, ${dateAlias}.${sourceDisplay} DESC) AS row_number ${join.from}) SELECT group_label, item_label, item_date FROM ranked WHERE row_number = 1;`,
            3,
            answer(
              [
                columnLabel(target, target.displayColumn),
                columnLabel(dateReference.table, sourceDisplay),
                dateReference.column.label,
              ],
              `One row per ${target.singular} with at least one related ${dateReference.table.singular}.`,
              `Choose the latest ${dateReference.column.label}; ties use ${columnLabel(dateReference.table, sourceDisplay)} descending.`,
            ),
          ),
        ];
      }),
    );

  return [];
}

function withOptionalContext(
  seed: string,
  family: ObjectiveFamily,
  table: TableSpec,
  alias: string,
  excluded: readonly string[],
  required: readonly { expression: string; label: string }[],
) {
  const random = randomFor(
    `${seed}:${generationVersion}:${family}:projection:${table.name}:${alias}`,
  );
  const eligible = table.columns.filter(
    (column) => !excluded.includes(column.name),
  );
  const optional = random() < 0.5 ? choose(random, eligible) : undefined;
  return projection([
    ...required,
    ...(optional
      ? [
          {
            expression: `${alias}.${optional.name}`,
            label: optional.label,
          },
        ]
      : []),
  ]);
}

function renderedJoin(
  seed: string,
  family: ObjectiveFamily,
  domain: DomainSpec,
  startTable: string,
  targetTable: string,
) {
  const direction =
    randomFor(
      `${seed}:${generationVersion}:${family}:join-render:${startTable}:${targetTable}`,
    )() < 0.5
      ? "forward"
      : "reverse";
  return joinPlan(domain, startTable, targetTable, "JOIN", { direction });
}

function withOptionalAggregate(
  seed: string,
  family: ObjectiveFamily,
  scope: string,
  required: readonly { expression: string; label: string }[],
  expression: string,
  label: string,
) {
  const include =
    randomFor(
      `${seed}:${generationVersion}:${family}:projection:${scope}:aggregate`,
    )() < 0.5;
  return projection([...required, ...(include ? [{ expression, label }] : [])]);
}
