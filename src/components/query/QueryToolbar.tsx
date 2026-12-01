import styled from "styled-components";
import {
  Button,
  Inline,
  PanelHeader,
  PrimaryButton,
  Tooltip,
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
        <Tooltip label="Test query · ⌘ + '" focusable={false}>
          <Button disabled={isComplete} onClick={() => onRun("test")}>
            TEST
          </Button>
        </Tooltip>
        <Tooltip label="Submit query · ⌘ + ↵" focusable={false}>
          <PrimaryButton disabled={isComplete} onClick={() => onRun("submit")}>
            SUBMIT
          </PrimaryButton>
        </Tooltip>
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
