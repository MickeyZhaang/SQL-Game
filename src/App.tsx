import { useEffect, useState } from "react";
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
import { useProgress } from "./game/progression/context";
import { chooseGameDifficulty } from "./game/progression/difficulty";
import { protectionCost } from "./game/progression/constants";
import { ShopModal } from "./components/progression/ShopModal";

function App() {
  const {
    progress: player,
    startGame,
    selectMode,
    recordSolved,
    restartUnsolved,
    revealSolution,
    purchaseProtection,
  } = useProgress();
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
  } = useGameSession({
    playMode: player.playMode,
    streak: player.streak,
    onSolved: recordSolved,
    onReveal: revealSolution,
  });
  const [isDifficultyPickerOpen, setIsDifficultyPickerOpen] = useState(false);
  const [isDebriefOpen, setIsDebriefOpen] = useState(false);
  const [isShopOpen, setIsShopOpen] = useState(false);
  useEffect(() => {
    function handleShopShortcut(event: KeyboardEvent) {
      if (
        event.metaKey &&
        !event.altKey &&
        !event.shiftKey &&
        event.key.toLowerCase() === "b" &&
        player.playMode === "game" &&
        !isLoading &&
        !isDifficultyPickerOpen &&
        !isDebriefOpen
      ) {
        event.preventDefault();
        setIsShopOpen((open) => !open);
      }
    }
    window.addEventListener("keydown", handleShopShortcut);
    return () => window.removeEventListener("keydown", handleShopShortcut);
  }, [player.playMode, isLoading, isDifficultyPickerOpen, isDebriefOpen]);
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
        playMode={player.playMode}
        streak={player.streak}
        longestStreak={player.longestStreak}
        currency={player.currency}
        protections={player.protections}
        onOpenShop={() => setIsShopOpen(true)}
        onOpenNewRun={() => setIsDifficultyPickerOpen(true)}
      />
      <InvestigationBrief
        queryStatus={queryStatus}
        objective={world.objective}
        onOpenDebrief={() => setIsDebriefOpen(true)}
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
          initialMode={player.playMode}
          onCancel={() => setIsDifficultyPickerOpen(false)}
          onSelect={(playMode, difficulty) => {
            if (playMode === "game") startGame();
            else {
              if (player.playMode === "game" && !isComplete) restartUnsolved();
              selectMode("zen");
            }
            const nextDifficulty =
              playMode === "game"
                ? chooseGameDifficulty(
                    crypto.getRandomValues(new Uint32Array(1))[0] / 4294967296,
                    0,
                  )
                : (difficulty ?? "easy");
            beginNewRun(nextDifficulty);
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
      {isShopOpen && (
        <ShopModal
          currency={player.currency}
          protections={player.protections}
          cost={protectionCost}
          onPurchase={purchaseProtection}
          onClose={() => setIsShopOpen(false)}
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
  gap: ${theme.space.lg};
  min-height: 37.5rem;
  max-width: ${theme.layout.contentMaxWidth};
  margin: 0 auto;

  @media (max-width: ${theme.breakpoint.mobile}) {
    grid-template-columns: 1fr;
  }
`;

export default App;
