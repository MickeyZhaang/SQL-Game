import type { DomainSpec } from "../domains";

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

export function hasSingleTargetPerSource(
  domain: DomainSpec,
  sourceTable: string,
  targetTable: string,
) {
  if (sourceTable === targetTable) return true;
  const path = findPath(domain, sourceTable, targetTable);
  return Boolean(path?.every((step) => step.currentTable === step.childTable));
}

export function joinPlan(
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
