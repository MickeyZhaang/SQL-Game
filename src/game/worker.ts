import initSqlJs, { type Database } from "sql.js";
import wasmUrl from "sql.js/dist/sql-wasm.wasm?url";
import { buildCase } from "./generator";
import type {
  Difficulty,
  Objective,
  QueryResult,
  WorkerMessage,
  WorkerRequest,
} from "./types";

type Value = string | number | null;
type ExpectedResult = { values: Value[][]; order: Objective["order"] };

let database: Database | undefined;
let expectedResult: ExpectedResult | undefined;
let solution = "";
let initializationId = 0;

function send(message: WorkerMessage) {
  self.postMessage(message);
}

function normalizeRow(row: Value[]) {
  return JSON.stringify(
    row.map((value) =>
      value === null
        ? null
        : typeof value === "number"
          ? Number(value)
          : String(value),
    ),
  );
}

function matchesExpected(values: Value[][], expected: ExpectedResult) {
  if (
    values.length !== expected.values.length ||
    values.some((row) => row.length !== expected.values[0]?.length)
  )
    return false;
  const actualRows = values.map(normalizeRow);
  const expectedRows = expected.values.map(normalizeRow);
  if (expected.order === "required")
    return actualRows.every((row, index) => row === expectedRows[index]);
  actualRows.sort();
  expectedRows.sort();
  return actualRows.every((row, index) => row === expectedRows[index]);
}

function formatSolution(query: string) {
  const clauses = query
    .trim()
    .replace(/\s+/g, " ")
    .replace(/\bLEFT\s+JOIN\b/gi, "LEFT_JOIN")
    .replace(/\bINNER\s+JOIN\b/gi, "INNER_JOIN")
    .replace(
      /\b(WITH|SELECT|FROM|LEFT_JOIN|INNER_JOIN|JOIN|WHERE|GROUP\s+BY|HAVING|ORDER\s+BY|LIMIT)\b/gi,
      "\n$1",
    )
    .trim()
    .split("\n")
    .map((line) =>
      line
        .trim()
        .replace(/LEFT_JOIN/g, "LEFT JOIN")
        .replace(/INNER_JOIN/g, "INNER JOIN"),
    );
  let depth = 0;
  return clauses
    .flatMap((line) => {
      if (line.startsWith(")")) depth -= 1;
      const indent = "  ".repeat(Math.max(depth, 0));
      depth +=
        (line.match(/\(/g)?.length ?? 0) - (line.match(/\)/g)?.length ?? 0);
      const select = line.match(/^SELECT\s+(.+)$/i);
      return select
        ? [`${indent}SELECT`, `${indent}  ${select[1]}`]
        : [`${indent}${line}`];
    })
    .join("\n");
}

async function initialize(seed: string, mode: Difficulty, requestId: number) {
  const runId = `${seed}:${mode}`;
  send({
    type: "progress",
    runId,
    label: "Selecting a case file",
    progress: 18,
  });
  const generated = buildCase(seed, mode);
  send({
    type: "progress",
    runId,
    label: "Opening the SQLite workspace",
    progress: 43,
  });
  const SQL = await initSqlJs({ locateFile: () => wasmUrl });
  const nextDatabase = new SQL.Database();
  generated.loads.forEach(({ create }) => nextDatabase.run(create));
  send({
    type: "progress",
    runId,
    label: "Loading relational records",
    progress: 67,
  });
  generated.loads.forEach(({ insert, rows }) => {
    const statement = nextDatabase.prepare(insert);
    rows.forEach((row) => statement.run(row));
    statement.free();
  });
  send({
    type: "progress",
    runId,
    label: "Verifying the investigation",
    progress: 82,
  });
  let selected: (typeof generated.candidates)[number] | undefined;
  let selectedResult: ReturnType<Database["exec"]>[number] | undefined;
  for (const candidate of generated.candidates.slice(0, 12)) {
    try {
      const candidateResult = nextDatabase.exec(candidate.solution)[0];
      if (
        candidateResult &&
        candidateResult.columns.length === candidate.expectedColumns &&
        candidateResult.values.length >= candidate.minimumRows &&
        candidateResult.values.length <= candidate.maximumRows
      ) {
        selected = candidate;
        selectedResult = candidateResult;
        break;
      }
    } catch {
      continue;
    }
  }
  if (!selected || !selectedResult)
    throw new Error("Unable to generate a meaningful investigation.");
  if (requestId !== initializationId) {
    nextDatabase.close();
    return;
  }
  database?.close();
  database = nextDatabase;
  solution = selected.solution;
  expectedResult = {
    values: selectedResult.values as Value[][],
    order: selected.objective.order,
  };
  send({
    type: "progress",
    runId,
    label: "Preparing the investigation",
    progress: 88,
  });
  send({
    type: "ready",
    world: { ...generated.world, objective: selected.objective },
  });
}

function execute(query: string, submitted: boolean) {
  if (!database) throw new Error("The workspace is still loading.");
  if (!/^(SELECT|WITH)\b/i.test(query.trim()))
    throw new Error(
      "Only read-only SELECT queries can be tested or submitted.",
    );
  const expected = expectedResult;
  if (!expected) throw new Error("This investigation step is unavailable.");
  const statement = database.exec(query)[0];
  const values = (statement?.values ?? []) as Value[][];
  const result: QueryResult = {
    submitted,
    columns: statement?.columns ?? [],
    values,
    solved: submitted && matchesExpected(values, expected),
  };
  send({ type: "result", result });
}

function reveal() {
  if (!solution) throw new Error("This solution is unavailable.");
  send({ type: "solution", query: formatSolution(solution) });
}

self.onmessage = (event: MessageEvent<WorkerRequest>) => {
  if (event.data.type === "initialize") {
    const requestId = ++initializationId;
    const runId = `${event.data.seed}:${event.data.mode}`;
    initialize(event.data.seed, event.data.mode, requestId).catch(
      (error: unknown) => {
        if (requestId !== initializationId) return;
        send({
          type: "error",
          runId,
          message:
            error instanceof Error
              ? error.message
              : "Unable to initialize this run.",
        });
      },
    );
    return;
  }
  try {
    if (event.data.type === "reveal") reveal();
    else execute(event.data.query, event.data.type === "submit");
  } catch (error) {
    send({
      type: "error",
      message:
        error instanceof Error ? error.message : "The query could not be run.",
    });
  }
};
