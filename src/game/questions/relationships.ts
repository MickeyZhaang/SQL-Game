import type { DomainSpec } from "../domains";

export type JoinStep = {
  currentTable: string;
  nextTable: string;
  childTable: string;
  childColumn: string;
  parentTable: string;
  parentColumn: string;
};

export type JoinPlan = {
  from: string;
  aliases: Map<string, string>;
};

type JoinPlanOptions = {
  direction?: "forward" | "reverse";
};

export function hasSingleTargetPerSource(
  domain: DomainSpec,
  sourceTable: string,
  targetTable: string,
) {
  if (sourceTable === targetTable) return true;
  const path = findJoinPath(domain, sourceTable, targetTable);
  return Boolean(path?.every((step) => step.currentTable === step.childTable));
}

export function joinPlan(
  domain: DomainSpec,
  startTable: string,
  targetTable: string,
  joinType = "JOIN",
  options: JoinPlanOptions = {},
): JoinPlan | undefined {
  if (startTable === targetTable)
    return {
      from: `FROM ${startTable} t0`,
      aliases: new Map([[startTable, "t0"]]),
    };
  const path = findJoinPath(domain, startTable, targetTable);
  if (!path) return undefined;
  const reverse = joinType === "JOIN" && options.direction === "reverse";
  const steps = reverse ? [...path].reverse() : path;
  const sourceTable = reverse ? targetTable : startTable;
  const aliases = new Map<string, string>([[sourceTable, "t0"]]);
  const clauses = [`FROM ${sourceTable} t0`];
  steps.forEach((step, index) => {
    const nextTable = reverse ? step.currentTable : step.nextTable;
    const nextAlias = `t${index + 1}`;
    aliases.set(nextTable, nextAlias);
    const childAlias =
      aliases.get(step.childTable) ??
      (step.childTable === nextTable ? nextAlias : undefined);
    const parentAlias =
      aliases.get(step.parentTable) ??
      (step.parentTable === nextTable ? nextAlias : undefined);
    if (!childAlias || !parentAlias)
      throw new Error("A join path lost a relationship alias.");
    clauses.push(
      `${joinType} ${nextTable} ${nextAlias} ON ${childAlias}.${step.childColumn} = ${parentAlias}.${step.parentColumn}`,
    );
  });
  return { from: clauses.join(" "), aliases };
}

export function findJoinPath(
  domain: DomainSpec,
  startTable: string,
  targetTable: string,
) {
  const queue: Array<{ table: string; path: JoinStep[] }> = [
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
      const step: JoinStep = {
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
