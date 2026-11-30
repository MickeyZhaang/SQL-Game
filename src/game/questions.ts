import type {
  ColumnSpec,
  DomainSpec,
  GeneratedValue,
  TableSpec,
} from "./domains";
import { choose, hash, integer, randomFor, rotate } from "./random";
import type {
  AnswerSpecification,
  Difficulty,
  Objective,
  ObjectiveFamily,
} from "./types";
import { generationVersion } from "./types";
import type { NumericPrecisionRule } from "./validation";

export type DatasetTable = {
  name: string;
  columns: string[];
  rows: GeneratedValue[][];
};

export type ObjectiveCandidate = {
  objective: Objective;
  solution: string;
  minimumRows: number;
  maximumRows: number;
  expectedColumns: number;
  numericPrecision?: readonly NumericPrecisionRule[];
};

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

type ColumnReference = {
  table: TableSpec;
  column: ColumnSpec;
};

type PathStep = {
  currentTable: string;
  nextTable: string;
  childTable: string;
  childColumn: string;
  parentTable: string;
  parentColumn: string;
};

type JoinPlan = {
  from: string;
  aliases: Map<string, string>;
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
  const familyOrder = rotate(families, families.indexOf(preferred));
  return familyOrder.flatMap((family) => {
    const candidates = buildFamily(family, seed, mode, domain, dataset);
    return rotate(
      candidates,
      hash(`${seed}:${generationVersion}:${family}:candidate`),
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
      return [
        candidate(
          seed,
          mode,
          family,
          `Filter ${reference.table.plural}`,
          `Return the ${columnLabel(reference.table, display)} and ${reference.column.label} for every ${reference.table.singular} where ${reference.column.label} is ${String(value)}.`,
          `SELECT ${display}, ${reference.column.name} FROM ${reference.table.name} WHERE ${reference.column.name} = ${literal(value)};`,
          2,
          answer(
            [columnLabel(reference.table, display), reference.column.label],
            `One row per matching ${reference.table.singular}.`,
          ),
        ),
      ];
    });

  if (family === "top-records")
    return measures.map((reference) => {
      const limit = integer(random, 3, 7);
      const display = reference.table.displayColumn;
      return candidate(
        seed,
        mode,
        family,
        `Inspect the largest ${reference.table.plural}`,
        `Return the ${columnLabel(reference.table, display)} and ${measureLabel(reference)} for the ${limit} ${reference.table.plural} with the highest ${measureLabel(reference)}.`,
        `SELECT ${display}, ${reference.column.name} FROM ${reference.table.name} ORDER BY ${reference.column.name} DESC, ${display} ASC LIMIT ${limit};`,
        2,
        answer(
          [columnLabel(reference.table, display), measureLabel(reference)],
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
      return [
        candidate(
          seed,
          mode,
          family,
          `Inspect ${reference.table.plural} by ${measureLabel(reference)}`,
          `Return the ${columnLabel(reference.table, display)} and ${measureLabel(reference)} for every ${reference.table.singular} where ${measureLabel(reference)} is ${operator === ">=" ? "at least" : "at most"} ${threshold}.`,
          `SELECT ${display}, ${reference.column.name} FROM ${reference.table.name} WHERE ${reference.column.name} ${operator} ${threshold};`,
          2,
          answer(
            [columnLabel(reference.table, display), measureLabel(reference)],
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
        const join = joinPlan(domain, reference.table.name, target.name);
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
        const join = joinPlan(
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
        return [
          candidate(
            seed,
            mode,
            family,
            `Compare ${measureReference.table.plural} by ${categoryReference.column.label}`,
            `Return each ${categoryReference.column.label} represented by matching ${measureReference.table.plural} and its ${noun} ${measureLabel(measureReference)}.${precisionNote}`,
            `SELECT ${categoryAlias}.${categoryReference.column.name}, ${expression} ${join.from} GROUP BY ${categoryAlias}.${categoryReference.column.name};`,
            2,
            answer(
              [
                categoryReference.column.label,
                `${noun} ${measureLabel(measureReference)}`,
              ],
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
        const join = joinPlan(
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
        const join = joinPlan(domain, measureReference.table.name, target.name);
        if (!join) return [];
        const measureAlias = join.aliases.get(measureReference.table.name);
        const targetAlias = join.aliases.get(target.name);
        if (!measureAlias || !targetAlias) return [];
        const limit = integer(random, 3, 6);
        const totals = `SELECT ${targetAlias}.${target.displayColumn} AS label, SUM(${measureAlias}.${measureReference.column.name}) AS total ${join.from} GROUP BY ${targetAlias}.id`;
        if (family === "top-groups")
          return [
            candidate(
              seed,
              mode,
              family,
              `Find the largest ${target.plural}`,
              `Return the ${columnLabel(target, target.displayColumn)} and total ${measureLabel(measureReference)} for the ${limit} ${target.plural} with the highest totals.`,
              `${totals} ORDER BY total DESC, label ASC LIMIT ${limit};`,
              2,
              answer(
                [
                  columnLabel(target, target.displayColumn),
                  `total ${measureLabel(measureReference)}`,
                ],
                `One row per selected ${target.singular}; only ${target.plural} with at least one related ${measureReference.table.singular} are considered. Return exactly ${limit} rows.`,
                `Highest total first; ties by ${columnLabel(target, target.displayColumn)} ascending.`,
              ),
              "required",
            ),
          ];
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
        const join = joinPlan(domain, reference.table.name, target.name);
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
        const join = joinPlan(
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
        const join = joinPlan(domain, dateReference.table.name, target.name);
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

function candidate(
  seed: string,
  mode: Difficulty,
  family: ObjectiveFamily,
  title: string,
  prompt: string,
  solution: string,
  expectedColumns: number,
  answer: AnswerSpecification,
  order: Objective["order"] = "irrelevant",
  numericPrecision?: readonly NumericPrecisionRule[],
): ObjectiveCandidate {
  return {
    objective: {
      id: `${family}-${hash(`${seed}:${solution}`).toString(16)}`,
      family,
      title,
      prompt,
      answer,
      starterQuery: mode === "easy" ? starterFor(solution) : "",
      order,
    },
    solution,
    minimumRows: 1,
    maximumRows: family === "related-filter" ? 120 : 80,
    expectedColumns,
    numericPrecision,
  };
}

function answer(
  columns: readonly string[],
  rowMeaning: string,
  ordering?: string,
  valueNotes?: readonly string[],
): AnswerSpecification {
  return { columns, rowMeaning, ordering, valueNotes };
}

function columnsOfKind(domain: DomainSpec, kind: ColumnSpec["kind"]) {
  return domain.tables.flatMap((table) =>
    table.columns
      .filter((column) => column.kind === kind)
      .map((column) => ({ table, column }) as ColumnReference),
  );
}

function valuesFor(
  dataset: readonly DatasetTable[],
  reference: ColumnReference,
) {
  const table = dataset.find((entry) => entry.name === reference.table.name);
  if (!table) return [];
  const index = table.columns.indexOf(reference.column.name);
  if (index < 0) return [];
  return [
    ...new Set(
      table.rows
        .map((row) => row[index])
        .filter((value): value is string | number => value !== null),
    ),
  ];
}

function tableByName(domain: DomainSpec, name: string) {
  const table = domain.tables.find((entry) => entry.name === name);
  if (!table) throw new Error(`Unknown table ${name}.`);
  return table;
}

function columnLabel(table: TableSpec, name: string) {
  if (name === "id") return `${table.singular} id`;
  return table.columns.find((column) => column.name === name)?.label ?? name;
}

function measureLabel(reference: ColumnReference) {
  return reference.column.label;
}

function hasSingleTargetPerSource(
  domain: DomainSpec,
  sourceTable: string,
  targetTable: string,
) {
  if (sourceTable === targetTable) return true;
  const path = findPath(domain, sourceTable, targetTable);
  return Boolean(path?.every((step) => step.currentTable === step.childTable));
}

function literal(value: string | number) {
  return typeof value === "number"
    ? String(value)
    : `'${value.replaceAll("'", "''")}'`;
}

function starterFor(solution: string) {
  const source = solution.match(/\bFROM\s+([\w]+)/i)?.[1];
  return source ? `SELECT\nFROM ${source};` : "SELECT\nFROM";
}

function joinPlan(
  domain: DomainSpec,
  startTable: string,
  targetTable: string,
  joinType = "JOIN",
): JoinPlan | undefined {
  if (startTable === targetTable)
    return {
      from: `FROM ${startTable} t0`,
      aliases: new Map([[startTable, "t0"]]),
    };
  const path = findPath(domain, startTable, targetTable);
  if (!path) return undefined;
  const aliases = new Map<string, string>([[startTable, "t0"]]);
  const clauses = [`FROM ${startTable} t0`];
  path.forEach((step, index) => {
    const currentAlias = aliases.get(step.currentTable);
    const nextAlias = `t${index + 1}`;
    if (!currentAlias) throw new Error("A join path lost its current alias.");
    aliases.set(step.nextTable, nextAlias);
    const condition =
      step.currentTable === step.childTable
        ? `${currentAlias}.${step.childColumn} = ${nextAlias}.${step.parentColumn}`
        : `${nextAlias}.${step.childColumn} = ${currentAlias}.${step.parentColumn}`;
    clauses.push(`${joinType} ${step.nextTable} ${nextAlias} ON ${condition}`);
  });
  return { from: clauses.join(" "), aliases };
}

function findPath(domain: DomainSpec, startTable: string, targetTable: string) {
  const queue: Array<{ table: string; path: PathStep[] }> = [
    { table: startTable, path: [] },
  ];
  const visited = new Set([startTable]);
  while (queue.length) {
    const current = queue.shift();
    if (!current) break;
    for (const relationship of domain.relationships) {
      const nextTable =
        relationship.childTable === current.table
          ? relationship.parentTable
          : relationship.parentTable === current.table
            ? relationship.childTable
            : undefined;
      if (!nextTable || visited.has(nextTable)) continue;
      const step: PathStep = {
        currentTable: current.table,
        nextTable,
        childTable: relationship.childTable,
        childColumn: relationship.childColumn,
        parentTable: relationship.parentTable,
        parentColumn: relationship.parentColumn,
      };
      const path = [...current.path, step];
      if (nextTable === targetTable) return path;
      visited.add(nextTable);
      queue.push({ table: nextTable, path });
    }
  }
  return undefined;
}
