import { domains } from "../domains";
import { buildObjectiveCandidates } from "../questions";
import { hash } from "../random";
import { generationVersion, type Difficulty } from "../types";
import { buildDataset } from "./buildDataset";
import type { GeneratedCase } from "./types";

export function buildCase(seed: string, mode: Difficulty): GeneratedCase {
  const domain =
    domains[hash(`${seed}:${generationVersion}:domain`) % domains.length];
  const { dataset, loads } = buildDataset(seed, domain);
  const candidates = buildObjectiveCandidates(seed, mode, domain, dataset);
  if (!candidates.length)
    throw new Error(`No ${mode} objectives are available for ${domain.id}.`);

  return {
    world: {
      generationVersion,
      seed,
      mode,
      caseId: domain.id,
      caseName: domain.name,
      caseSummary: domain.summary,
      caseStory: domain.story,
      tables: dataset.map((table) => ({
        name: table.name,
        columns: table.columns,
        rowCount: table.rows.length,
      })),
      relationships: domain.relationships.map((relationship) => ({
        fromTable: relationship.childTable,
        fromColumn: relationship.childColumn,
        toTable: relationship.parentTable,
        toColumn: relationship.parentColumn,
      })),
    },
    loads,
    candidates,
  };
}
