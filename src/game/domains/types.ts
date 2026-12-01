import type { CaseId } from "../types";

export type GeneratedValue = string | number | null;

export type ColumnSpec =
  | {
      name: string;
      label: string;
      kind: "label";
      prefixes: readonly string[];
      suffixes?: readonly string[];
    }
  | {
      name: string;
      label: string;
      kind: "category";
      values: readonly string[];
    }
  | {
      name: string;
      label: string;
      kind: "measure";
      minimum: number;
      maximum: number;
    }
  | {
      name: string;
      label: string;
      kind: "date";
      months: number;
    };

export type TableSpec = {
  name: string;
  singular: string;
  plural: string;
  rowRange: readonly [number, number];
  displayColumn: string;
  columns: readonly ColumnSpec[];
};

export type RelationshipSpec = {
  childTable: string;
  childColumn: string;
  parentTable: string;
  parentColumn: "id";
  coverage: number;
};

export type DomainSpec = {
  id: CaseId;
  name: string;
  summary: string;
  story: string;
  topology?: "operational";
  tables: readonly TableSpec[];
  relationships: readonly RelationshipSpec[];
};
