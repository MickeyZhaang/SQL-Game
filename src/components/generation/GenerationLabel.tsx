import type { GenerationStage } from "../../game/types";
const labels: Record<GenerationStage, string> = {
  selecting: "Selecting a case file",
  opening: "Opening the SQLite workspace",
  loading: "Loading relational records",
  verifying: "Verifying the investigation",
  preparing: "Preparing the investigation",
  starting: "Preparing your case file",
  finalizing: "Finalizing your case file",
  ready: "Workspace ready",
  failed: "Unable to prepare this run",
};
export function GenerationLabel({ stage }: { stage: GenerationStage }) {
  return labels[stage];
}
