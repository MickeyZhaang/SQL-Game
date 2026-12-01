import { useState } from "react";
import styled, { createGlobalStyle } from "styled-components";
import { DebriefModal } from "./components/debrief/DebriefModal";
import { LoadingScreen } from "./components/generation/LoadingScreen";
import { InvestigationBrief } from "./components/investigation/InvestigationBrief";
import { SchemaExplorer } from "./components/investigation/SchemaExplorer";
import { QueryWorkspace } from "./components/query/QueryWorkspace";
import { DifficultyModal } from "./components/run/DifficultyModal";
import { RunHeader } from "./components/run/RunHeader";
import { theme } from "./components/ui";
import { useGameSession } from "./hooks/useGameSession";

function App() {
  const {
    seed,
    mode,
    world,
    isComplete,
    progress,
    query,
    queryStatus,
    result,
    revealedQuery,
    error,
    isLoading,
    isGeneratingNextRun,
    beginNewRun,
    executeQuery,
    updateQuery,
    toggleSolution,
  } = useGameSession();
  const [isDifficultyPickerOpen, setIsDifficultyPickerOpen] = useState(false);
  const [isDebriefOpen, setIsDebriefOpen] = useState(false);
  if (isLoading || !world)
    return (
      <>
        <GlobalStyle />
        <LoadingScreen mode={mode} progress={progress} seed={seed} />
      </>
    );

  return (
    <GameShell>
      <GlobalStyle />
      <RunHeader
        onOpenDebrief={() => setIsDebriefOpen(true)}
        onOpenNewRun={() => setIsDifficultyPickerOpen(true)}
      />
      <InvestigationBrief
        queryStatus={queryStatus}
        objective={world.objective}
      />
      <Workspace>
        <SchemaExplorer tables={world.tables} />
        <QueryWorkspace
          error={error}
          generationProgress={isGeneratingNextRun ? progress : null}
          isComplete={isComplete}
          onQueryChange={updateQuery}
          onRevealToggle={toggleSolution}
          onRun={executeQuery}
          query={query}
          revealedQuery={revealedQuery}
          result={result}
        />
      </Workspace>
      {isDifficultyPickerOpen && (
        <DifficultyModal
          onCancel={() => setIsDifficultyPickerOpen(false)}
          onSelect={(mode) => {
            beginNewRun(mode);
            setIsDifficultyPickerOpen(false);
          }}
        />
      )}
      {isDebriefOpen && (
        <DebriefModal
          isComplete={isComplete}
          onClose={() => setIsDebriefOpen(false)}
          world={world}
        />
      )}
    </GameShell>
  );
}

const GlobalStyle = createGlobalStyle`
  :root {
    color: ${theme.color.text};
    background: ${theme.color.canvas};
    font-family: ${theme.font.family.sans};
    font-synthesis: none;
    text-rendering: optimizeLegibility;
  }

  * { box-sizing: border-box; }
  body { min-width: 320px; margin: 0; }
`;

const GameShell = styled.main`
  min-height: 100vh;
  padding: ${theme.space.xxxl};
  color: ${theme.color.text};
  background: ${theme.color.canvas};

  @media (max-width: ${theme.breakpoint.mobile}) {
    padding: ${theme.space.lg};
  }
`;

const Workspace = styled.section`
  display: grid;
  grid-template-columns: 16rem minmax(0, 1fr);
  min-height: 37.5rem;
  max-width: ${theme.layout.contentMaxWidth};
  margin: 0 auto;
  border: 1px solid ${theme.color.border};
  border-radius: ${theme.radius.default};
  overflow: hidden;

  @media (max-width: ${theme.breakpoint.mobile}) {
    grid-template-columns: 1fr;
  }
`;

export default App;
