import type { Objective, QueryResult } from "./types";

export type NumericPrecisionRule = {
  column: number;
  decimalPlaces: number;
};

export type ExpectedResult = {
  values: QueryResult["values"];
  order: Objective["order"];
  numericPrecision?: readonly NumericPrecisionRule[];
};

function normalizeValue(
  value: QueryResult["values"][number][number],
  decimalPlaces: number | undefined,
) {
  if (decimalPlaces !== undefined) {
    const numericValue =
      typeof value === "number"
        ? value
        : typeof value === "string" && value.trim()
          ? Number(value)
          : Number.NaN;
    if (Number.isFinite(numericValue))
      return Number(numericValue.toFixed(decimalPlaces));
  }
  if (value === null) return null;
  if (typeof value === "number") return Number(value);
  const numericValue = value.trim() ? Number(value) : Number.NaN;
  return Number.isFinite(numericValue) ? numericValue : String(value);
}

export function isReadOnlyQuery(query: string) {
  const statement = query
    .trimStart()
    .replace(/^(?:(?:--[^\r\n]*(?:\r?\n|$)|\/\*[\s\S]*?\*\/)\s*)+/, "");
  return /^(SELECT|WITH)\b/i.test(statement);
}

function normalizeRow(
  row: QueryResult["values"][number],
  precisionByColumn: ReadonlyMap<number, number>,
) {
  return JSON.stringify(
    row.map((value, column) =>
      normalizeValue(value, precisionByColumn.get(column)),
    ),
  );
}

export function matchesExpected(
  values: QueryResult["values"],
  expected: ExpectedResult,
) {
  if (
    values.length !== expected.values.length ||
    values.some((row) => row.length !== expected.values[0]?.length)
  )
    return false;
  const precisionByColumn = new Map(
    expected.numericPrecision?.map(({ column, decimalPlaces }) => [
      column,
      decimalPlaces,
    ]),
  );
  const actualRows = values.map((row) => normalizeRow(row, precisionByColumn));
  const expectedRows = expected.values.map((row) =>
    normalizeRow(row, precisionByColumn),
  );
  if (expected.order === "required")
    return actualRows.every((row, index) => row === expectedRows[index]);
  actualRows.sort();
  expectedRows.sort();
  return actualRows.every((row, index) => row === expectedRows[index]);
}
