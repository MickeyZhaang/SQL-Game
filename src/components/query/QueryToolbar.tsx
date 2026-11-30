import styled from "styled-components";
import { Button, PrimaryButton } from "../ui/Button";
import { Shortcut } from "../ui/Shortcut";
import { Inline } from "../ui/Structure";
export function QueryToolbar({
  isComplete,
  revealedQuery,
  onRevealToggle,
  onRun,
}: {
  isComplete: boolean;
  revealedQuery: string;
  onRevealToggle: () => void;
  onRun: (action: "test" | "submit") => void;
}) {
  return (
    <EditorHeading>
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
  margin-left: auto;
  flex-wrap: wrap;
  justify-content: flex-end;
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
