import { domains } from "../domains";
import { buildObjectiveCandidates } from "../questions";
import { hash, randomFor, shuffle } from "../random";
import { generationVersion, type Difficulty } from "../types";
import { buildDataset } from "./buildDataset";
import { withTopology } from "./topology";
import type { GeneratedCase } from "./types";

export function buildCase(seed: string, mode: Difficulty): GeneratedCase {
  const selectedDomain =
    domains[hash(`${seed}:${generationVersion}:domain`) % domains.length];
  const domain = withTopology(seed, selectedDomain);
  const { dataset, loads } = buildDataset(seed, domain);
  const candidates = buildObjectiveCandidates(seed, mode, domain, dataset);
  const tables = shuffle(
    randomFor(`${seed}:${generationVersion}:schema-display:tables`),
    dataset,
  );
  const relationships = shuffle(
    randomFor(`${seed}:${generationVersion}:schema-display:relationships`),
    domain.relationships,
  );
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
      tables: tables.map((table) => ({
        name: table.name,
        columns: table.columns,
        rowCount: table.rows.length,
      })),
      relationships: relationships.map((relationship) => ({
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
