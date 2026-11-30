import styled from "styled-components";
import type { QueryStatus } from "../../game/types";
import { Button, PrimaryButton } from "../ui/Button";
import { Shortcut } from "../ui/Shortcut";
import { StatusToken } from "../ui/StatusToken";
import { Inline } from "../ui/Structure";
export function QueryToolbar({
  queryStatus,
  isComplete,
  revealedQuery,
  onRevealToggle,
  onRun,
}: {
  queryStatus: QueryStatus;
  isComplete: boolean;
  revealedQuery: string;
  onRevealToggle: () => void;
  onRun: (action: "test" | "submit") => void;
}) {
  return (
    <EditorHeading>
      <StatusToken status={queryStatus} />
      <EditorActions>
        <ToolbarButton
          aria-pressed={Boolean(revealedQuery)}
          disabled={isComplete}
          onClick={onRevealToggle}
        >
          {revealedQuery ? "HIDE SOLUTION" : "SOLUTION"}
        </ToolbarButton>
        <ToolbarButton disabled={isComplete} onClick={() => onRun("test")}>
          TEST <Shortcut>⌘ + '</Shortcut>
        </ToolbarButton>
        <ToolbarPrimaryButton
          disabled={isComplete}
          onClick={() => onRun("submit")}
        >
          SUBMIT <Shortcut>⌘ + ↵</Shortcut>
        </ToolbarPrimaryButton>
      </EditorActions>
    </EditorHeading>
  );
}
const EditorHeading = styled(Inline)`
  justify-content: space-between;
  padding: 14px 18px;
  border-bottom: 1px solid #31372e;
`;

const EditorActions = styled(Inline)`
  gap: 8px;
  flex-wrap: wrap;
`;

const ToolbarButton = styled(Button)`
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.08em;
`;

const ToolbarPrimaryButton = styled(PrimaryButton)`
  font-size: 0.72rem;
  letter-spacing: 0.08em;
`;
