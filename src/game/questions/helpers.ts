import type { ColumnSpec, DomainSpec, TableSpec } from "../domains";
import { hash } from "../random";
import type {
  AnswerSpecification,
  Difficulty,
  Objective,
  ObjectiveFamily,
} from "../types";
import type { NumericPrecisionRule } from "../validation";
import type { DatasetTable, ObjectiveCandidate } from "./types";

export type ColumnReference = {
  table: TableSpec;
  column: ColumnSpec;
};

export type ProjectionField = {
  expression: string;
  label: string;
};

export type ProjectionPlan = {
  fields: readonly ProjectionField[];
};

export function candidate(
  seed: string,
  mode: Difficulty,
  family: ObjectiveFamily,
  title: string,
  prompt: string,
  solution: string,
  declaredColumns: number,
  answer: AnswerSpecification,
  order: Objective["order"] = "irrelevant",
  numericPrecision?: readonly NumericPrecisionRule[],
): ObjectiveCandidate {
  if (declaredColumns !== answer.columns.length)
    throw new Error(
      `${family} declared ${declaredColumns} columns but describes ${answer.columns.length}.`,
    );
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
    expectedColumns: answer.columns.length,
    numericPrecision,
  };
}

export function answer(
  columns: readonly string[],
  rowMeaning: string,
  ordering?: string,
  valueNotes?: readonly string[],
): AnswerSpecification {
  return { columns, rowMeaning, ordering, valueNotes };
}

export function projection(fields: readonly ProjectionField[]): ProjectionPlan {
  return { fields };
}

export function selectList(plan: ProjectionPlan) {
  return plan.fields.map((field) => field.expression).join(", ");
}

export function projectionLabels(plan: ProjectionPlan) {
  return plan.fields.map((field) => field.label);
}

export function describeColumns(labels: readonly string[]) {
  if (labels.length === 1) return labels[0];
  if (labels.length === 2) return `${labels[0]} and ${labels[1]}`;
  return `${labels.slice(0, -1).join(", ")}, and ${labels.at(-1)}`;
}

export function columnsOfKind(domain: DomainSpec, kind: ColumnSpec["kind"]) {
  return domain.tables.flatMap((table) =>
    table.columns
      .filter((column) => column.kind === kind)
      .map((column) => ({ table, column }) as ColumnReference),
  );
}

export function valuesFor(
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

export function tableByName(domain: DomainSpec, name: string) {
  const table = domain.tables.find((entry) => entry.name === name);
  if (!table) throw new Error(`Unknown table ${name}.`);
  return table;
}

export function columnLabel(table: TableSpec, name: string) {
  if (name === "id") return `${table.singular} id`;
  return table.columns.find((column) => column.name === name)?.label ?? name;
}

export function measureLabel(reference: ColumnReference) {
  return reference.column.label;
}

export function literal(value: string | number) {
  return typeof value === "number"
    ? String(value)
    : `'${value.replaceAll("'", "''")}'`;
}

function starterFor(solution: string) {
  const source = solution.match(/\bFROM\s+([\w]+)/i)?.[1];
  return source ? `SELECT\nFROM ${source};` : "SELECT\nFROM";
}
