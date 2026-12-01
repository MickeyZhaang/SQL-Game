# SQL generation randomization implementation plan

This plan increases replayability by varying schema topology, valid objective selection, join traversal, and the number of requested result columns while preserving deterministic generation from a seed. The recommended sequence starts with low-risk selection and projection changes, then introduces semantic join plans and new topology archetypes after the audit can measure them.

## Scope

The implementation should make repeated runs feel structurally different without treating cosmetic SQL changes as meaningful variety. A seed must continue to produce one stable dataset, investigation, reference query, answer specification, and validation contract for a given generation version.

Included:

- Seeded shuffling of objective families and candidates.
- Family-aware variation in requested result columns.
- Typed projection and join plans used by prompts, SQL, and validation metadata.
- Safe inner-join rendering variants.
- Additional schema topology archetypes.
- Distribution and semantic checks in the generation audit.

Excluded from the initial implementation:

- Query-performance or execution-plan challenges.
- Arbitrary SQL rewrites that do not change the player task.
- Random reversal of outer joins.
- Cyclic schemas.
- Server-side generation or persistence.

## Verified baseline

| Area                 | Current behavior                                                                                                                                                                      | Source                                                                                                                                                                             |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Determinism          | Domain, dataset values, family parameters, and candidates derive from the seed and generation version.                                                                                | [`src/game/world/buildCase.ts`](src/game/world/buildCase.ts), [`src/game/world/buildDataset.ts`](src/game/world/buildDataset.ts), [`src/game/questions.ts`](src/game/questions.ts) |
| Domain selection     | One of 12 domains is selected by hashing the seed and generation version.                                                                                                             | [`src/game/world/buildCase.ts`](src/game/world/buildCase.ts)                                                                                                                       |
| Repeated topology    | Seven domains use `operationalDomain`, which always creates the same entity -> activity -> record chain.                                                                              | [`src/game/domains.ts`](src/game/domains.ts)                                                                                                                                       |
| Join planning        | `joinPlan` performs a deterministic breadth-first search and renders aliases as `t0`, `t1`, and onward.                                                                               | [`src/game/questions/relationships.ts`](src/game/questions/relationships.ts)                                                                                                       |
| Path alternatives    | Most current domain graphs are trees, so changing relationship iteration order generally cannot produce a different path between the same tables.                                     | [`src/game/domains.ts`](src/game/domains.ts), [`src/game/questions/relationships.ts`](src/game/questions/relationships.ts)                                                         |
| Candidate ordering   | The preferred family is first, then both families and their candidates are rotated rather than fully shuffled.                                                                        | [`src/game/questions.ts`](src/game/questions.ts), [`src/game/random.ts`](src/game/random.ts)                                                                                       |
| Candidate validation | The worker evaluates at most 12 candidates in order and selects the first result with an acceptable row and column count.                                                             | [`src/game/worker.ts`](src/game/worker.ts)                                                                                                                                         |
| Result validation    | Submitted values must have the same row count and column width as the expected result. Column order matters; aliases do not.                                                          | [`src/game/validation.ts`](src/game/validation.ts)                                                                                                                                 |
| Projection contract  | Each candidate independently supplies its SQL, requested column descriptions, and numeric `expectedColumns` value.                                                                    | [`src/game/questions/helpers.ts`](src/game/questions/helpers.ts), [`src/game/questions.ts`](src/game/questions.ts)                                                                 |
| Dataset construction | Tables must currently be declared in parent-before-child order because relationship values search the already-built dataset.                                                          | [`src/game/world/buildDataset.ts`](src/game/world/buildDataset.ts)                                                                                                                 |
| Existing audit       | The audit checks determinism, prompt/column-count agreement, aggregate path direction, executable candidates, family/domain coverage, absence-query semantics, and numeric precision. | [`scripts/audit-generation.ts`](scripts/audit-generation.ts)                                                                                                                       |

The repeated join experience is therefore primarily a topology problem. Alias changes, predicate reordering, or relationship-array shuffling would provide visual variation but would not create materially different exercises.

## Design decisions

### Use independent deterministic random streams

Each generation decision should derive its own random stream from the run seed and generation version:

| Stream             | Owns                                                                |
| ------------------ | ------------------------------------------------------------------- |
| `:domain`          | Domain selection                                                    |
| `:topology`        | Domain topology archetype and topology parameters                   |
| `:data`            | Row counts, relationship coverage, and generated values             |
| `:family`          | Preferred objective family                                          |
| `:candidate-order` | Candidate ordering within a family                                  |
| `:projection`      | Required and optional result fields                                 |
| `:join-render`     | Safe rendering direction and aliases                                |
| `:parameters`      | Thresholds, limits, selected category values, and rounding variants |

Adding a projection option should not silently change the dataset or selected domain. This isolation reduces seed drift within a generation version and makes failed audit cases reproducible.

### Shuffle before validation and preserve early exit

Replace `rotate` with a seeded Fisher-Yates shuffle for family and candidate order. The worker should retain its current first-valid search and 12-candidate cap.

This is preferred over executing every candidate and choosing from all valid candidates:

| Option                              | Convention fit                        | Runtime                               | Distribution                           | Recommendation |
| ----------------------------------- | ------------------------------------- | ------------------------------------- | -------------------------------------- | -------------- |
| Seeded shuffle, then first valid    | Preserves the current worker contract | Bounded by the existing 12 executions | Stronger than rotation                 | Use            |
| Execute all candidates, then choose | Changes selection behavior            | Adds more SQLite executions per run   | Strong                                 | Defer          |
| Continue rotating                   | No migration work                     | Current cost                          | Similar neighboring order across seeds | Replace        |

The shuffle remains O(n), matching the existing rotation's asymptotic complexity. It does not introduce a new factor of n.

### Generate one projection contract

Prompt text, SQL selection, answer specifications, and validation metadata must be derived from one `ProjectionPlan`. They should not make separate random decisions.

```ts
type ProjectionField = {
  expression: string;
  label: string;
  role: "identity" | "dimension" | "measure" | "aggregate" | "position";
};

type ProjectionPlan = {
  fields: readonly ProjectionField[];
};
```

`expectedColumns` should be derived from `projection.fields.length` inside `candidate`; callers should no longer pass a separate number. This removes one existing drift opportunity while preserving the worker's numeric column-count check.

### Vary columns only when they preserve row meaning

Projection width should be family-aware. Optional fields must add useful context and preserve the objective's row grain.

| Difficulty | Target range | Rules                                                                                                                                               |
| ---------- | -----------: | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| Easy       |  1-3 columns | Use fields from the selected row or relationship. Keep identity and the filtered or ordered value when it is necessary to understand the task.      |
| Medium     |  2-3 columns | Keep the grouping field and primary aggregate. A third column may be another explicitly requested aggregate, such as matching-row count.            |
| Hard       |  1-4 columns | Add same-grain context to absence and latest-row objectives, or a second aggregate to grouped objectives. Preserve the semantic core of the family. |

Recommended family policies:

| Family                  | Width | Variation policy                                                                                                               |
| ----------------------- | ----: | ------------------------------------------------------------------------------------------------------------------------------ |
| `filter`                |   1-3 | Identity is required; the predicate field and one same-table context field are eligible.                                       |
| `range-filter`          |   2-3 | Identity and compared measure are required; one same-table context field is eligible.                                          |
| `distinct-values`       |     1 | Fixed because the family asks for one distinct dimension.                                                                      |
| `related-filter`        |   2-3 | Both related identities are required; the predicate field is optionally returned but always stated when included.              |
| `top-records`           |   2-3 | Identity and ordered measure are required; one same-table context field is eligible.                                           |
| `group-total`           |   2-3 | Group and total are required; matching-row count is eligible.                                                                  |
| `group-average`         |   2-3 | Group and average are required; matching-row count is eligible. Precision remains attached to the average field's final index. |
| `relation-count`        |     2 | Fixed because identity plus count is the complete task.                                                                        |
| `top-groups`            |   2-3 | Group and total are required; matching-row count is eligible.                                                                  |
| `threshold-groups`      |     2 | Fixed because the count is both the filter and returned metric.                                                                |
| `filtered-total`        |   1-2 | Total is required; qualifying-row count is eligible.                                                                           |
| `missing-related`       |   1-2 | Parent identity is required; one same-parent context field is eligible.                                                        |
| `no-matching-related`   |   1-2 | Target identity is required; one same-target context field is eligible.                                                        |
| `monthly-total`         |   2-3 | Month and total are required; matching-row count is eligible.                                                                  |
| `repair-missing-counts` |     2 | Fixed so the broken-query repair remains focused on missing zero-count groups.                                                 |
| `latest-per-group`      |   3-4 | Group identity, selected record identity, and date are required; one field from the selected record is eligible.               |
| `above-average`         |   2-3 | Group and total are required; matching-row count is eligible without changing the comparison metric.                           |

Grouped queries must explicitly group every selected nonaggregate field. The implementation must not rely on SQLite accepting a non-grouped selected column. Optional sibling or child fields are ineligible when they can multiply the objective's row grain.

### Represent joins semantically before rendering SQL

`joinPlan` currently returns a completed SQL fragment. Split path discovery from rendering:

```ts
type JoinStep = {
  childTable: string;
  childColumn: string;
  parentTable: string;
  parentColumn: string;
};

type SemanticJoinPlan = {
  tables: readonly string[];
  steps: readonly JoinStep[];
  preservedTable?: string;
  grainTable: string;
};
```

The semantic plan should own relationship meaning and row grain. A renderer may then vary the starting table and alias assignment only when the resulting query retains that meaning.

Safe initial rendering policy:

- Reverse a complete linear inner-join path when every relationship is used once and no branch is introduced.
- Keep `LEFT JOIN` plans anchored on the preserved table.
- Keep `NOT EXISTS` correlation direction fixed.
- Do not add sibling joins to aggregate queries unless the plan proves they cannot multiply the grain table.
- Treat alias and predicate-operand changes as renderer details, not as measured gameplay variety.

The existing aggregate audit assumes every rendered step travels child -> parent. It must be replaced with a grain-preservation check before reverse inner-join rendering is enabled.

### Separate construction order from presentation order

New branching and bridge schemas should not depend on handwritten parent-before-child arrays. Compute a topological table order for dataset construction and reject cyclic definitions. Build a table lookup map once, then generate each table after all of its parents.

The world may independently seed-shuffle table presentation after construction. This changes how the player encounters the model without changing load order or foreign-key generation.

Topological sorting is O(V + E). Replacing repeated table lookup scans with a map prevents the refactor from adding a nested table-search factor.

## Target architecture

```text
seed + generation version
  -> domain vocabulary
  -> topology archetype
  -> topologically ordered dataset
  -> objective family and parameters
  -> semantic join plan and row grain
  -> projection plan
  -> SQL renderer
  -> prompt + answer specification + expected result contract
```

Suggested file ownership:

```text
src/game/
  random.ts
  questions/
    types.ts
    helpers.ts
    projections.ts
    relationships.ts
    renderQuery.ts
    families/
      easy.ts
      medium.ts
      hard.ts
  world/
    buildCase.ts
    buildDataset.ts
    topology.ts
```

Splitting question families should occur only while modifying them for projections. It should not be a separate mechanical rewrite before behavior is covered by the expanded audit.

## Implementation phases

### Phase 1: Measure the current generator

Add an audit report for:

- Selected candidate index.
- Projection width by difficulty and family.
- Join hop count by difficulty and family.
- Join starting direction for eligible inner-join paths.
- Domain topology signature.
- Result row-count bands.

Acceptance:

- The existing 240-seed-per-mode audit still passes.
- The report makes the current repeated three-table chain and fixed projection widths visible.
- Metrics are derived during the existing candidate traversal rather than by adding a second full traversal.

### Phase 2: Seeded selection and projection plans

Implement seeded Fisher-Yates shuffle, introduce `ProjectionPlan`, and migrate families to derive prompt columns, SQL fields, precision indices, and expected width from it.

Acceptance:

- Same seed, mode, and generation version produce byte-equivalent generated cases.
- Different seeds exercise every eligible projection width in the audit sample.
- Fixed-width families never leave their declared width.
- `objective.answer.columns.length` always equals the executed result width.
- Average precision targets the average field even when an optional field changes its position.
- Candidate validation remains capped at 12 and stops at the first valid result.

### Phase 3: Semantic join plans and safe rendering variants

Expose path discovery as structured data, record row grain and preservation rules, then render safe linear inner-join paths from either end using the `:join-render` stream.

Acceptance:

- Eligible inner-join families produce both traversal directions across the audit sample.
- Outer joins always begin from the preserved side.
- Absence objectives continue using correlated `NOT EXISTS`.
- Aggregate results are identical across both safe renderings of the same semantic plan.
- No candidate gains duplicate contribution from a branch or sibling relationship.

### Phase 4: Topology archetypes

Add reusable topology builders while preserving domain vocabulary. Initial archetypes should be:

| Archetype       | Shape                                           | Exercise value                                 |
| --------------- | ----------------------------------------------- | ---------------------------------------------- |
| Chain           | A -> B -> C                                     | Direct multi-hop joins and rollups             |
| Star            | B -> A, C -> A                                  | Multiple facts or dimensions around one entity |
| Branching tree  | C -> B -> A and D -> B                          | Path selection without cycles                  |
| Bridge          | A <- AB -> B with fact records below the bridge | Deliberate many-to-many reasoning              |
| Optional branch | Required chain plus a partially covered child   | Outer joins and absence checks                 |

Not every archetype should support every objective family. Family eligibility should be determined from semantic capabilities such as a safe measure-to-dimension path, not from table names or array positions.

Acceptance:

- Dataset construction succeeds regardless of domain table declaration order.
- Every topology is connected and acyclic at the foreign-key dependency level.
- Bridge schemas preserve their intended many-to-many grain.
- All topology archetypes occur across the audit seed sample.
- Every mode still reaches every configured objective family.

### Phase 5: Version and compatibility boundary

Once selection, projection, or topology behavior changes, increment `generationVersion` from 6 to 7. Existing version-6 seeds are not required to reproduce under version 7; version 7 must be internally deterministic.

Acceptance:

- The debrief displays generator version 7.
- Rebuilding every audited version-7 seed produces the same serialized case.
- README architecture notes match the new generator ownership.

## Audit additions

| Check                                                       | Failure prevented                           |
| ----------------------------------------------------------- | ------------------------------------------- |
| Projection plan width equals SQL result width               | Prompt/reference drift                      |
| Prompt column labels equal answer specification labels      | Hidden returned fields                      |
| Precision rule points to a projected numeric field          | Rounding applied to the wrong column        |
| Every nonaggregate selected field is grouped where required | SQLite-specific ambiguous aggregation       |
| Grain table appears once in the semantic plan               | Duplicate contribution                      |
| Join steps correspond to declared relationships             | Invented or disconnected joins              |
| Preserved table remains on the outer-join preserving side   | Missing zero-related entities               |
| Both rendering directions return equivalent values          | Unsafe join reversal                        |
| Projection-width coverage by eligible family                | Random option exists but is unreachable     |
| Topology coverage and hop distribution                      | Apparent variety without structural variety |
| Candidate search never exceeds 12 executions                | Generation-cost regression                  |

Distribution assertions should verify reachability rather than demand equal frequency. Exact percentages would make the audit brittle without proving semantic correctness.

## Performance constraints

| Change                      | Complexity requirement                                                                 |
| --------------------------- | -------------------------------------------------------------------------------------- |
| Seeded shuffle              | O(n), replacing the existing O(n) rotation                                             |
| Projection eligibility      | One pass over fields available to the selected tables; no per-candidate dataset rescan |
| Path discovery              | O(V + E) per requested path, matching the graph search already performed               |
| Dataset dependency ordering | O(V + E) with table and indegree maps                                                  |
| Candidate verification      | Existing maximum of 12 SQLite executions                                               |
| Audit metrics               | Collected during existing loops; no second seed-by-family cross product                |

Projection selection should use precomputed table metadata. It must not scan generated rows once per optional field.

## Risks and mitigations

| Risk                                                          | Mitigation                                                                          |
| ------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| More columns make easy tasks unexpectedly difficult           | Restrict easy optional fields to same-row context and cap width at three.           |
| Optional aggregates alter the meaning of the task             | Model them as explicit projection fields and state them in both prompt and debrief. |
| Reverse join rendering duplicates aggregate inputs            | Permit only validated linear inner paths and compare both renderings in the audit.  |
| Bridge schemas produce accidental many-to-many multiplication | Make grain explicit and require families to declare bridge-aware eligibility.       |
| New random decisions change unrelated seed output             | Use independent named random streams and bump the generation version.               |
| More candidates increase loading time                         | Preserve the 12-candidate cap and first-valid early exit.                           |
| A large `questions.ts` refactor hides behavior changes        | Move one difficulty group at a time while keeping each commit audit-green.          |

## Recommended commit breakdown

| Commit                                             | Scope                                                      | Required verification                 |
| -------------------------------------------------- | ---------------------------------------------------------- | ------------------------------------- |
| 1. Add generation diversity metrics                | Audit reporting only; no generated behavior changes        | `npm run audit:generation`            |
| 2. Add seeded shuffle and projection contracts     | Random utility, projection types, candidate-derived widths | Format, lint, build, generation audit |
| 3. Migrate easy projection variants                | Easy families and their audit coverage                     | Format, lint, build, generation audit |
| 4. Migrate medium and hard projection variants     | Aggregate precision and fixed/variable family policies     | Format, lint, build, generation audit |
| 5. Introduce semantic join planning                | Structured paths with current rendering retained           | Format, lint, build, generation audit |
| 6. Add safe inner-join rendering variants          | Direction selection and equivalence checks                 | Format, lint, build, generation audit |
| 7. Topologically order dataset construction        | Construction order independent of declarations             | Format, lint, build, generation audit |
| 8. Add topology archetypes                         | Chain, star, tree, bridge, and optional branch             | Format, lint, build, generation audit |
| 9. Bump generator version and update documentation | Version 7 compatibility boundary and README                | Full validation suite                 |

## Done state

- A seed and difficulty deterministically reproduce the same version-7 run.
- Eligible objectives request different, explicitly stated numbers of columns within their difficulty range.
- The prompt, debrief, reference SQL, precision policy, and validator share one projection contract.
- Structurally different topology archetypes appear across runs.
- Eligible inner joins vary traversal direction without changing results.
- Outer joins, absence queries, and aggregates retain explicit row-grain semantics.
- Candidate verification remains bounded and loading work does not gain a new unbounded factor.
- Formatting, linting, production build, and the expanded generation audit pass.
