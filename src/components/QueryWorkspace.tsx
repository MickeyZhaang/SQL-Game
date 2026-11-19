import type { QueryResult } from "../game/types";
import styled from "styled-components";
import { Button, PrimaryButton } from "./ui/Button";
import { Eyebrow } from "./ui/Eyebrow";
import { Shortcut } from "./ui/Shortcut";
import { SqlEditor } from "./ui/SqlEditor";
import {
  Body,
  Inline,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./ui/Structure";

type QueryWorkspaceProps = {
  error: string;
  isComplete: boolean;
  onContinue: () => void;
  onQueryChange: (query: string) => void;
  onRevealToggle: () => void;
  onRun: (action: "test" | "submit") => void;
  query: string;
  revealedQuery: string;
  result: QueryResult | null;
  showNextAction: boolean;
  isFinalObjective: boolean;
};

export function QueryWorkspace({
  error,
  isComplete,
  isFinalObjective,
  onContinue,
  onQueryChange,
  onRevealToggle,
  onRun,
  query,
  revealedQuery,
  result,
  showNextAction,
}: QueryWorkspaceProps) {
  return (
    <EditorPanel>
      <EditorHeading>
        <Eyebrow>QUERY</Eyebrow>
        <EditorActions $gap="8px">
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
      <EditorSurface>
        <SqlEditor
          disabled={isComplete}
          onChange={onQueryChange}
          onSubmit={() => onRun("submit")}
          onTest={() => onRun("test")}
          value={query}
        />
        {revealedQuery && (
          <SolutionOverlay>
            <Eyebrow>CANONICAL SOLUTION</Eyebrow>
            <SolutionCode>{revealedQuery}</SolutionCode>
          </SolutionOverlay>
        )}
      </EditorSurface>
      {error && <ErrorMessage>{error}</ErrorMessage>}
      <ResultsPanel
        isFinalObjective={isFinalObjective}
        onContinue={onContinue}
        result={result}
        showNextAction={showNextAction}
      />
    </EditorPanel>
  );
}

const EditorPanel = styled.section`
  display: grid;
  grid-template-rows: auto 270px auto 1fr;
  min-width: 0;

  @media (max-width: 720px) {
    grid-template-rows: auto 250px auto 1fr;
  }
`;

const EditorHeading = styled(Inline)`
  justify-content: space-between;
  padding: 14px 18px;
  border-bottom: 1px solid #31372e;
`;

const EditorActions = styled(Inline)`
  flex-wrap: wrap;
`;

const EditorSurface = styled.div`
  position: relative;
  min-height: 0;
`;

const SolutionOverlay = styled.div`
  position: absolute;
  inset: 0;
  overflow: auto;
  padding: 20px 22px;
  color: #e6eadf;
  background: #111310;
`;

const SolutionCode = styled.pre`
  margin: 22px 0 0;
  color: #d6e68e;
  white-space: pre-wrap;
  font:
    0.93rem/1.65 ui-monospace,
    monospace;
`;

const ErrorMessage = styled(Body)`
  padding: 20px;
  color: #f3a39b;
  border-top: 1px solid #533430;
  background: #211715;
`;

const ResultsPanelContainer = styled.section`
  min-height: 0;
  border-top: 1px solid #31372e;
  background: #151714;
`;

const ResultsHeading = styled(Inline)`
  justify-content: space-between;
  padding: 14px 18px;
  border-bottom: 1px solid #31372e;
`;

const ResultStatus = styled.span`
  color: #d6e68e;
  font-size: 0.8rem;
  font-weight: 700;
`;

const EmptyMessage = styled(Body)`
  padding: 20px;
  color: #969d90;
`;

const ContinueRow = styled(Inline)`
  justify-content: space-between;
  padding: 16px 18px;
  border-top: 1px solid #31372e;
  color: #c3c6bd;
  font-size: 0.85rem;

  @media (max-width: 720px) {
    flex-direction: column;
    align-items: flex-start;
  }
`;

const TableScroll = styled.div`
  overflow: auto;
`;

const ResultTableElement = styled(Table)`
  width: 100%;
  font:
    0.8rem ui-monospace,
    monospace;
  text-align: left;
`;

const ResultTableHeader = styled(TableHeader)`
  padding: 11px 16px;
  color: #aeb5a6;
  border-bottom: 1px solid #292d27;
  background: #1b1e1a;
  font-weight: 500;
  white-space: nowrap;
`;

const ResultTableCell = styled(TableCell)`
  padding: 11px 16px;
  color: #d7dbd2;
  border-bottom: 1px solid #292d27;
  white-space: nowrap;
`;

function ResultsPanel({
  isFinalObjective,
  onContinue,
  result,
  showNextAction,
}: {
  isFinalObjective: boolean;
  onContinue: () => void;
  result: QueryResult | null;
  showNextAction: boolean;
}) {
  return (
    <ResultsPanelContainer>
      <ResultsHeading>
        <Eyebrow>{result?.submitted ? "SUBMISSION" : "TEST OUTPUT"}</Eyebrow>
        {result?.solved && <ResultStatus>Finding confirmed</ResultStatus>}
      </ResultsHeading>
      {result ? (
        <ResultTable result={result} />
      ) : (
        <EmptyMessage>
          Test a query to inspect its output, then submit when ready.
        </EmptyMessage>
      )}
      {showNextAction && (
        <ContinueRow $gap="16px">
          <Body>
            {isFinalObjective
              ? "All findings are confirmed."
              : "This finding unlocks the next lead."}
          </Body>
          <PrimaryButton onClick={onContinue}>
            {isFinalObjective ? "Close case" : "Continue investigation"}
          </PrimaryButton>
        </ContinueRow>
      )}
    </ResultsPanelContainer>
  );
}

function ResultTable({ result }: { result: QueryResult }) {
  if (!result.columns.length)
    return (
      <EmptyMessage>Query ran successfully. No rows returned.</EmptyMessage>
    );
  return (
    <TableScroll>
      <ResultTableElement>
        <TableHead>
          <TableRow>
            {result.columns.map((column) => (
              <ResultTableHeader key={column}>{column}</ResultTableHeader>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {result.values.map((row, index) => (
            <TableRow key={index}>
              {row.map((value, cellIndex) => (
                <ResultTableCell key={cellIndex}>
                  {value ?? "NULL"}
                </ResultTableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </ResultTableElement>
    </TableScroll>
  );
}
