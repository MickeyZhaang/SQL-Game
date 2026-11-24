import { useState } from "react";
import type { QueryResult } from "../game/types";
import styled from "styled-components";
import { Button, PrimaryButton } from "./ui/Button";
import { Eyebrow } from "./ui/Eyebrow";
import { ProgressBar } from "./ui/ProgressBar";
import { Shortcut } from "./ui/Shortcut";
import { SqlEditor } from "./ui/SqlEditor";
import { StatusToken, type StatusTokenStatus } from "./ui/StatusToken";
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
  generationProgress: { label: string; progress: number } | null;
  isComplete: boolean;
  onQueryChange: (query: string) => void;
  onRevealToggle: () => void;
  onRun: (action: "test" | "submit") => void;
  query: string;
  queryStatus: StatusTokenStatus;
  revealedQuery: string;
  result: QueryResult | null;
};

export function QueryWorkspace({
  error,
  generationProgress,
  isComplete,
  onQueryChange,
  onRevealToggle,
  onRun,
  query,
  queryStatus,
  revealedQuery,
  result,
}: QueryWorkspaceProps) {
  return (
    <EditorPanel>
      <EditorHeading>
        <StatusToken status={queryStatus} />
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
        {generationProgress && (
          <EditorGeneration>
            <GenerationHeading>
              <Eyebrow>NEXT RUN</Eyebrow>
              <GenerationLabel>{generationProgress.label}</GenerationLabel>
            </GenerationHeading>
            <ProgressBar value={generationProgress.progress} variant="edge" />
          </EditorGeneration>
        )}
      </EditorSurface>
      {error && <ErrorMessage>{error}</ErrorMessage>}
      <ResultsPanel result={result} />
    </EditorPanel>
  );
}

const EditorPanel = styled.section`
  display: flex;
  flex-direction: column;
  min-width: 0;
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
  flex: 0 0 270px;
  min-height: 0;

  @media (max-width: 720px) {
    flex-basis: 250px;
  }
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
  flex: 1;
  min-height: 0;
  overflow: hidden;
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

const EditorGeneration = styled.section`
  position: absolute;
  z-index: 2;
  right: 0;
  bottom: 0;
  left: 0;
  border-top: 1px solid #31372e;
  background: #191c17;
`;

const GenerationHeading = styled(Inline)`
  justify-content: space-between;
  padding: 8px 12px;
`;

const GenerationLabel = styled(Body)`
  color: #969d90;
  font-size: 0.75rem;
`;

const TableScroll = styled.div`
  max-height: 280px;
  overflow: auto;
`;

const ResultExpansion = styled(Inline)`
  justify-content: space-between;
  padding: 9px 12px;
  color: #969d90;
  border-top: 1px solid #292d27;
  font-size: 0.75rem;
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

function ResultsPanel({ result }: { result: QueryResult | null }) {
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
    </ResultsPanelContainer>
  );
}

function ResultTable({ result }: { result: QueryResult }) {
  const [showAllRows, setShowAllRows] = useState(false);
  if (!result.columns.length)
    return (
      <EmptyMessage>Query ran successfully. No rows returned.</EmptyMessage>
    );
  const previewLimit = 6;
  const hasMoreRows = result.values.length > previewLimit;
  const visibleRows = showAllRows
    ? result.values
    : result.values.slice(0, previewLimit);
  return (
    <>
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
            {visibleRows.map((row, index) => (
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
      {hasMoreRows && (
        <ResultExpansion>
          <Body>
            Showing {showAllRows ? result.values.length : previewLimit} of{" "}
            {result.values.length} rows
          </Body>
          <Button onClick={() => setShowAllRows((current) => !current)}>
            {showAllRows ? "Show preview" : "Show all rows"}
          </Button>
        </ResultExpansion>
      )}
    </>
  );
}
