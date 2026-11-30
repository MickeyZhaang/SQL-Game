# SQL Game

A client-side SQL investigation game. Each run is a deterministic dataset generated from a seed and loaded into an in-browser SQLite database.

The generator selects a versioned domain, creates its relational data from isolated seeded random streams, and builds an investigation from a difficulty-specific question family. The SQLite worker verifies a bounded set of candidates and uses the selected query result as the answer contract, so equivalent SQL submissions are accepted.

Question meaning lives in `src/game/questions.ts`, domain semantics and relationships live in `src/game/domains.ts`, and world generation lives in `src/game/world/`. Its `buildCase.ts` entry point combines dataset construction with objective generation; `buildDataset.ts` owns related table data and SQL load statements, and `generateValue.ts` owns seeded column values.

## Development

```bash
npm install
npm run dev
```

## Validation

```bash
npm run build
npm run lint
```
