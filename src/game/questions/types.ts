import type { GeneratedValue } from "../domains";
import type { Objective } from "../types";
import type { NumericPrecisionRule } from "../validation";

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
