import type { ColumnSpec, DomainSpec } from "../domains";
import { integer, randomFor } from "../random";
import { generationVersion } from "../types";
import { generateValue } from "./generateValue";
import type { DatasetTable, TableLoad } from "./types";

export function buildDataset(
  seed: string,
  domain: DomainSpec,
): { dataset: DatasetTable[]; loads: TableLoad[] } {
  const dataset: DatasetTable[] = [];
  const loads: TableLoad[] = [];
  const tablesByName = new Map(
    domain.tables.map((table) => [table.name, table]),
  );
  const generatedTables = new Set<string>();
  const pending = new Set(domain.tables.map((table) => table.name));

  while (pending.size) {
    const table = [...pending]
      .map((name) => tablesByName.get(name))
      .find(
        (candidate) =>
          candidate &&
          domain.relationships
            .filter(
              (relationship) => relationship.childTable === candidate.name,
            )
            .every((relationship) =>
              generatedTables.has(relationship.parentTable),
            ),
      );
    if (!table)
      throw new Error(`Domain ${domain.id} has cyclic table dependencies.`);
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
    generatedTables.add(table.name);
    pending.delete(table.name);
    loads.push({
      create: `CREATE TABLE ${table.name} (${columnNames
        .map((column) => `${column} ${sqlType(table.columns, column)}`)
        .join(", ")})`,
      insert: `INSERT INTO ${table.name} VALUES (${placeholders})`,
      rows,
    });
  }

  return { dataset, loads };
}

function sqlType(columns: readonly ColumnSpec[], name: string) {
  if (name === "id") return "INTEGER PRIMARY KEY";
  const column = columns.find((entry) => entry.name === name);
  if (!column) return "INTEGER NOT NULL";
  return column.kind === "measure" ? "INTEGER NOT NULL" : "TEXT NOT NULL";
}
