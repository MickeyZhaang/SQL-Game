import type { DomainSpec, RelationshipSpec } from "../domains";
import { choose, randomFor } from "../random";
import { generationVersion } from "../types";

export function withTopology(seed: string, domain: DomainSpec): DomainSpec {
  if (domain.topology !== "operational") return domain;
  const shape = choose(
    randomFor(`${seed}:${generationVersion}:topology:${domain.id}`),
    ["chain", "star"] as const,
  );
  if (shape === "chain") return domain;
  const [activityToEntity, recordToActivity] = domain.relationships;
  if (!activityToEntity || !recordToActivity)
    throw new Error(`Operational domain ${domain.id} has an invalid topology.`);
  return {
    ...domain,
    relationships: [
      activityToEntity,
      {
        ...recordToActivity,
        childColumn: activityToEntity.childColumn,
        parentTable: activityToEntity.parentTable,
      } satisfies RelationshipSpec,
    ],
  };
}
