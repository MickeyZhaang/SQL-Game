import styled from "styled-components";
import { Button, Inline, PrimaryButton, Shortcut, theme } from "../ui";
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
  padding: ${theme.space[14]} ${theme.space[18]};
  border-bottom: 1px solid ${theme.color.border};
`;

const EditorActions = styled(Inline)`
  gap: ${theme.space[8]};
  margin-left: auto;
  flex-wrap: wrap;
  justify-content: flex-end;
`;

const ToolbarButton = styled(Button)`
  font-weight: 700;
  letter-spacing: 0.08em;
`;

const ToolbarPrimaryButton = styled(PrimaryButton)`
  letter-spacing: 0.08em;
`;
