import type { GenerationProgress } from "../../game/types";
import { GenerationLabel as StageLabel } from "../generation/GenerationLabel";
import type { QueryResult, QueryStatus } from "../../game/types";
import styled from "styled-components";
import { QueryToolbar } from "./QueryToolbar";
import { Eyebrow } from "../ui/Eyebrow";
import { ProgressBar } from "../ui/ProgressBar";
import { SqlEditor } from "../ui/SqlEditor";
import { Body, Inline } from "../ui/Structure";
import { QueryResults } from "./QueryResults";

type QueryWorkspaceProps = {
  error: string;
  generationProgress: GenerationProgress | null;
  isComplete: boolean;
  onQueryChange: (query: string) => void;
  onRevealToggle: () => void;
  onRun: (action: "test" | "submit") => void;
  query: string;
  queryStatus: QueryStatus;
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
      <QueryToolbar
        queryStatus={queryStatus}
        isComplete={isComplete}
        revealedQuery={revealedQuery}
        onRevealToggle={onRevealToggle}
        onRun={onRun}
      />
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
              <GenerationLabel>
                <StageLabel stage={generationProgress.stage} />
              </GenerationLabel>
            </GenerationHeading>
            <ProgressBar value={generationProgress.progress} variant="edge" />
          </EditorGeneration>
        )}
      </EditorSurface>
      {error && <ErrorMessage>{error}</ErrorMessage>}
      <QueryResults result={result} />
    </EditorPanel>
  );
}

const EditorPanel = styled.section`
  display: flex;
  flex-direction: column;
  min-width: 0;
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
