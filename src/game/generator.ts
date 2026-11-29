import { domains, type ColumnSpec, type GeneratedValue } from "./domains";
import {
  buildObjectiveCandidates,
  type DatasetTable,
  type ObjectiveCandidate,
} from "./questions";
import { choose, hash, integer, randomFor } from "./random";
import { generationVersion, type Difficulty, type World } from "./types";

type TableLoad = {
  create: string;
  insert: string;
  rows: GeneratedValue[][];
};

export type GeneratedCase = {
  world: Omit<World, "objective">;
  loads: TableLoad[];
  candidates: ObjectiveCandidate[];
};

export function buildCase(seed: string, mode: Difficulty): GeneratedCase {
  const domain =
    domains[hash(`${seed}:${generationVersion}:domain`) % domains.length];
  const dataset: DatasetTable[] = [];
  const loads: TableLoad[] = [];

  for (const table of domain.tables) {
    const relationships = domain.relationships.filter(
      (relationship) => relationship.childTable === table.name,
    );
    const columnNames = [
      "id",
      ...relationships.map((relationship) => relationship.childColumn),
      ...table.columns.map((column) => column.name),
    ];
    const count = integer(
      randomFor(`${seed}:${generationVersion}:data:${table.name}:count`),
      table.rowRange[0],
      table.rowRange[1],
    );
    const rows = Array.from({ length: count }, (_, index) => {
      const id = index + 1;
      const relationshipValues = relationships.map((relationship) => {
        const parent = dataset.find(
          (entry) => entry.name === relationship.parentTable,
        );
        if (!parent)
          throw new Error(
            `Table ${table.name} was generated before parent ${relationship.parentTable}.`,
          );
        const coveredParents = Math.max(
          1,
          Math.floor(parent.rows.length * relationship.coverage),
        );
        return integer(
          randomFor(
            `${seed}:${generationVersion}:data:${table.name}:${relationship.childColumn}:${id}`,
          ),
          1,
          coveredParents,
        );
      });
      const values = table.columns.map((column) =>
        generateValue(seed, table.name, column, index),
      );
      return [id, ...relationshipValues, ...values];
    });
    const placeholders = columnNames.map(() => "?").join(", ");
    dataset.push({ name: table.name, columns: columnNames, rows });
    loads.push({
      create: `CREATE TABLE ${table.name} (${columnNames
        .map((column) => `${column} ${sqlType(table.columns, column)}`)
        .join(", ")})`,
      insert: `INSERT INTO ${table.name} VALUES (${placeholders})`,
      rows,
    });
  }

  const candidates = buildObjectiveCandidates(seed, mode, domain, dataset);
  if (!candidates.length)
    throw new Error(`No ${mode} objectives are available for ${domain.id}.`);

  return {
    world: {
      generationVersion,
      seed,
      mode,
      caseId: domain.id,
      caseName: domain.name,
      caseSummary: domain.summary,
      caseStory: domain.story,
      tables: dataset.map((table) => ({
        name: table.name,
        columns: table.columns,
        rowCount: table.rows.length,
      })),
      relationships: domain.relationships.map((relationship) => ({
        fromTable: relationship.childTable,
        fromColumn: relationship.childColumn,
        toTable: relationship.parentTable,
        toColumn: relationship.parentColumn,
      })),
    },
    loads,
    candidates,
  };
}

function generateValue(
  seed: string,
  table: string,
  column: ColumnSpec,
  index: number,
) {
  const random = randomFor(
    `${seed}:${generationVersion}:data:${table}:${column.name}:${index}`,
  );
  if (column.kind === "label") {
    const prefix = choose(random, column.prefixes);
    const suffix = column.suffixes ? ` ${choose(random, column.suffixes)}` : "";
    return `${prefix}${suffix} ${String(index + 1).padStart(2, "0")}`;
  }
  if (column.kind === "category")
    return index < column.values.length
      ? column.values[index]
      : choose(random, column.values);
  if (column.kind === "measure")
    return integer(random, column.minimum, column.maximum);
  const month = 1 + (index % column.months);
  const day = integer(random, 1, 28);
  return `2025-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function sqlType(columns: readonly ColumnSpec[], name: string) {
  if (name === "id") return "INTEGER PRIMARY KEY";
  const column = columns.find((entry) => entry.name === name);
  if (!column) return "INTEGER NOT NULL";
  return column.kind === "measure" ? "INTEGER NOT NULL" : "TEXT NOT NULL";
}
