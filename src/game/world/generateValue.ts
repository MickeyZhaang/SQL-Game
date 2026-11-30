import type { ColumnSpec } from "../domains";
import { choose, integer, randomFor } from "../random";
import { generationVersion } from "../types";

export function generateValue(
  seed: string,
  table: string,
  column: ColumnSpec,
  index: number,
) {
  const random = randomFor(
    `${seed}:${generationVersion}:data:${table}:${column.name}:${index}`,
  );
  if (column.kind === "label") {
    const prefix = choose(random, column.prefixes);
    const suffix = column.suffixes ? ` ${choose(random, column.suffixes)}` : "";
    return `${prefix}${suffix} ${String(index + 1).padStart(2, "0")}`;
  }
  if (column.kind === "category")
    return index < column.values.length
      ? column.values[index]
      : choose(random, column.values);
  if (column.kind === "measure")
    return integer(random, column.minimum, column.maximum);
  const month = 1 + (index % column.months);
  const day = integer(random, 1, 28);
  return `2025-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}
