import styled from "styled-components";
import type { QueryStatus } from "../game/types";
import { Button, PrimaryButton } from "./ui/Button";
import { Shortcut } from "./ui/Shortcut";
import { StatusToken } from "./ui/StatusToken";
import { Inline } from "./ui/Structure";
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
        <Button
          aria-pressed={Boolean(revealedQuery)}
          disabled={isComplete}
          onClick={onRevealToggle}
        >
          {revealedQuery ? "Hide solution" : "Reveal solution"}
        </Button>
        <Button disabled={isComplete} onClick={() => onRun("test")}>
          Test <Shortcut>⌘ + '</Shortcut>
        </Button>
        <PrimaryButton disabled={isComplete} onClick={() => onRun("submit")}>
          Submit <Shortcut>⌘ + ↵</Shortcut>
        </PrimaryButton>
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
