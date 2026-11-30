import type { GenerationProgress } from "../../game/types";
import { GenerationLabel as StageLabel } from "../generation/GenerationLabel";
import type { QueryResult } from "../../game/types";
import styled from "styled-components";
import { QueryToolbar } from "./QueryToolbar";
import { Body, Eyebrow, Inline, ProgressBar, SqlEditor, theme } from "../ui";
import { QueryResults } from "./QueryResults";

type QueryWorkspaceProps = {
  error: string;
  generationProgress: GenerationProgress | null;
  isComplete: boolean;
  onQueryChange: (query: string) => void;
  onRevealToggle: () => void;
  onRun: (action: "test" | "submit") => void;
  query: string;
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
  revealedQuery,
  result,
}: QueryWorkspaceProps) {
  return (
    <EditorPanel>
      <QueryToolbar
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

  @media (max-width: ${theme.breakpoint.mobile}) {
    flex-basis: 250px;
  }
`;

const SolutionOverlay = styled.div`
  position: absolute;
  inset: 0;
  overflow: auto;
  padding: ${theme.space[20]} ${theme.space[22]};
  color: ${theme.color.textCode};
  background: ${theme.color.canvas};
`;

const SolutionCode = styled.pre`
  margin: 22px 0 0;
  color: ${theme.color.accent};
  white-space: pre-wrap;
  font-family: ${theme.editor.fontFamily};
  font-size: ${theme.editor.fontSize};
  line-height: ${theme.editor.lineHeight};
`;

const ErrorMessage = styled(Body)`
  padding: ${theme.space[20]};
  color: ${theme.color.danger};
  border-top: 1px solid ${theme.color.dangerBorder};
  background: ${theme.color.dangerSurface};
`;

const EditorGeneration = styled.section`
  position: absolute;
  z-index: 2;
  right: 0;
  bottom: 0;
  left: 0;
  border-top: 1px solid ${theme.color.border};
  background: ${theme.color.surfaceRaised};
`;

const GenerationHeading = styled(Inline)`
  justify-content: space-between;
  padding: ${theme.space[8]} ${theme.space[12]};
`;

const GenerationLabel = styled(Body)`
  color: ${theme.color.textLowContrast};
  font-size: ${theme.fontSize.small};
`;
