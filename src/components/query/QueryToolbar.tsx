import styled from "styled-components";
import {
  Button,
  Inline,
  PanelHeader,
  PrimaryButton,
  Shortcut,
  theme,
} from "../ui";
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
    <PanelHeader>
      <EditorActions>
        <Button
          aria-pressed={Boolean(revealedQuery)}
          disabled={isComplete}
          onClick={onRevealToggle}
        >
          {revealedQuery ? "HIDE SOLUTION" : "SOLUTION"}
        </Button>
        <Button disabled={isComplete} onClick={() => onRun("test")}>
          TEST <Shortcut>⌘ + '</Shortcut>
        </Button>
        <PrimaryButton disabled={isComplete} onClick={() => onRun("submit")}>
          SUBMIT <Shortcut>⌘ + ↵</Shortcut>
        </PrimaryButton>
      </EditorActions>
    </PanelHeader>
  );
}

const EditorActions = styled(Inline)`
  gap: ${theme.space.sm};
  margin-left: auto;
  flex-wrap: wrap;
  justify-content: flex-end;
`;
