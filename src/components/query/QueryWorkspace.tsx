import type { GenerationProgress } from "../../game/types";
import { GenerationLabel as StageLabel } from "../generation/GenerationLabel";
import type { QueryResult } from "../../game/types";
import styled from "styled-components";
import { QueryToolbar } from "./QueryToolbar";
import {
  Body,
  Eyebrow,
  PanelHeader,
  ProgressBar,
  SqlEditor,
  theme,
} from "../ui";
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
            <PanelHeader>
              <Eyebrow>NEXT RUN</Eyebrow>
              <GenerationLabel>
                <StageLabel stage={generationProgress.stage} />
              </GenerationLabel>
            </PanelHeader>
            <ProgressBar value={generationProgress.progress} />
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
  overflow: hidden;
  border: 1px solid ${theme.color.border};
  border-radius: ${theme.radius.default};
`;

const EditorSurface = styled.div`
  position: relative;
  flex: 0 0 16rem;
  min-height: 0;
`;

const SolutionOverlay = styled.div`
  position: absolute;
  inset: 0;
  overflow: auto;
  padding: ${theme.space.xl};
  color: ${theme.color.text};
  background: ${theme.color.canvas};
`;

const SolutionCode = styled.pre`
  margin: ${theme.space.xl} 0 0;
  color: ${theme.color.accent};
  white-space: pre-wrap;
  font-family: ${theme.font.family.mono};
  font-size: ${theme.font.size.editor};
  line-height: ${theme.font.lineHeight.code};
`;

const ErrorMessage = styled(Body)`
  padding: ${theme.space.xl};
  color: ${theme.color.danger};
  border-top: 1px solid ${theme.color.danger};
  background: ${theme.color.surface};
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

const GenerationLabel = styled(Body)`
  color: ${theme.color.textMuted};
  font-size: ${theme.font.size.small};
`;
