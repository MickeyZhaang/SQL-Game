import type { GeneratedValue } from "../domains";
import type { ObjectiveCandidate } from "../questions/types";
import type { World } from "../types";

export type { DatasetTable } from "../questions/types";

export type TableLoad = {
  create: string;
  insert: string;
  rows: GeneratedValue[][];
};

export type GeneratedCase = {
  world: Omit<World, "objective">;
  loads: TableLoad[];
  candidates: ObjectiveCandidate[];
};
