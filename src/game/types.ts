export type TableDefinition = {
  name: string;
  columns: string[];
  rowCount: number;
};

export const generationVersion = 7;

export type RelationshipDefinition = {
  fromTable: string;
  fromColumn: string;
  toTable: string;
  toColumn: string;
};

export type ObjectiveFamily =
  | "filter"
  | "range-filter"
  | "distinct-values"
  | "related-filter"
  | "top-records"
  | "group-total"
  | "group-average"
  | "relation-count"
  | "top-groups"
  | "threshold-groups"
  | "filtered-total"
  | "missing-related"
  | "no-matching-related"
  | "monthly-total"
  | "repair-missing-counts"
  | "ranked-groups"
  | "latest-per-group"
  | "above-average";

export type Objective = {
  id: string;
  family: ObjectiveFamily;
  title: string;
  prompt: string;
  answer: AnswerSpecification;
  starterQuery: string;
  order: "required" | "irrelevant";
};

export type AnswerSpecification = {
  columns: readonly string[];
  rowMeaning: string;
  ordering?: string;
  valueNotes?: readonly string[];
};

export type Difficulty = "easy" | "medium" | "hard";

export type CaseId =
  | "margin"
  | "freight"
  | "marketplace"
  | "research"
  | "events"
  | "clinic"
  | "campus"
  | "studio"
  | "farm"
  | "hotel"
  | "energy"
  | "support";

export type World = {
  generationVersion: number;
  seed: string;
  caseId: CaseId;
  caseName: string;
  caseSummary: string;
  caseStory: string;
  mode: Difficulty;
  tables: TableDefinition[];
  relationships: RelationshipDefinition[];
  objective: Objective;
};

export type QueryResult = {
  submitted: boolean;
  columns: string[];
  values: Array<Array<string | number | null>>;
  solved: boolean;
};

export type WorkerMessage =
  | {
      type: "progress";
      runId: string;
      stage: GenerationStage;
      progress: number;
    }
  | { type: "ready"; world: World }
  | { type: "result"; result: QueryResult }
  | { type: "solution"; query: string }
  | { type: "error"; message: string; runId?: string };

export type WorkerRequest =
  | { type: "initialize"; seed: string; mode: Difficulty }
  | { type: "test"; query: string }
  | { type: "submit"; query: string }
  | { type: "reveal" };

export type QueryStatus = "in-progress" | "success" | "try-again";

export type GenerationStage =
  | "selecting"
  | "opening"
  | "loading"
  | "verifying"
  | "preparing"
  | "starting"
  | "finalizing"
  | "ready"
  | "failed";
export type GenerationProgress = { stage: GenerationStage; progress: number };
