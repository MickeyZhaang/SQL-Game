import { useEffect, useRef, useState } from "react";
import styled, { createGlobalStyle } from "styled-components";
import { DebriefModal } from "./components/DebriefModal";
import { DifficultyModal } from "./components/DifficultyModal";
import { InvestigationBrief } from "./components/InvestigationBrief";
import { LoadingScreen } from "./components/LoadingScreen";
import { QueryWorkspace } from "./components/QueryWorkspace";
import { RunHeader } from "./components/RunHeader";
import { SchemaExplorer } from "./components/SchemaExplorer";
import type {
  Difficulty,
  QueryResult,
  WorkerMessage,
  World,
} from "./game/types";
import { familyForSeed } from "./game/questions";
import GameWorker from "./game/worker?worker";

const storageKey = "sql-game-current-seed";
const modeStorageKey = "sql-game-current-mode";
const familyHistoryKey = "sql-game-family-history";
const minimumLoadingTime = 3400;

function newSeed() {
  return crypto.randomUUID().slice(0, 8);
}

function familyHistory() {
  try {
    const value = JSON.parse(localStorage.getItem(familyHistoryKey) ?? "[]");
    return Array.isArray(value)
      ? value.filter((entry): entry is string => typeof entry === "string")
      : [];
  } catch {
    return [];
  }
}

function nextSeedFor(mode: Difficulty) {
  const recent = familyHistory();
  for (let attempt = 0; attempt < 16; attempt += 1) {
    const candidate = newSeed();
    if (!recent.slice(-2).includes(familyForSeed(candidate, mode)))
      return candidate;
  }
  return newSeed();
}

function rememberFamily(family: string) {
  const recent = familyHistory();
  localStorage.setItem(
    familyHistoryKey,
    JSON.stringify([...recent.slice(-5), family]),
  );
}

function runKey(seed: string, mode: Difficulty) {
  return `${seed}:${mode}`;
}

function App() {
  const worker = useRef<Worker | null>(null);
  const loadingStartedAt = useRef(0);
  const latestRun = useRef("");
  const readyTimer = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );
  const progressTimer = useRef<ReturnType<typeof setInterval> | undefined>(
    undefined,
  );
  const [seed, setSeed] = useState(
    () => localStorage.getItem(storageKey) ?? newSeed(),
  );
  const [mode, setMode] = useState<Difficulty>(
    () => (localStorage.getItem(modeStorageKey) as Difficulty | null) ?? "easy",
  );
  const [world, setWorld] = useState<World | null>(null);
  const [isComplete, setIsComplete] = useState(false);
  const [progress, setProgress] = useState({
    label: "Preparing your case file",
    progress: 0,
  });
  const [query, setQuery] = useState("");
  const [result, setResult] = useState<QueryResult | null>(null);
  const [revealedQuery, setRevealedQuery] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isDifficultyPickerOpen, setIsDifficultyPickerOpen] = useState(false);
  const [isDebriefOpen, setIsDebriefOpen] = useState(false);

  function startProgressTimer() {
    clearInterval(progressTimer.current);
    progressTimer.current = setInterval(() => {
      const elapsed = performance.now() - loadingStartedAt.current;
      const timedProgress = Math.min(
        96,
        5 + Math.round((elapsed / minimumLoadingTime) * 91),
      );
      setProgress((current) => ({ ...current, progress: timedProgress }));
    }, 50);
  }

  function startLoading() {
    loadingStartedAt.current = performance.now();
    clearTimeout(readyTimer.current);
    startProgressTimer();
    setIsLoading(true);
    setResult(null);
    setRevealedQuery("");
    setError("");
    setProgress({ label: "Preparing your case file", progress: 5 });
  }

  function finishLoading(nextWorld: World) {
    if (runKey(nextWorld.seed, nextWorld.mode) !== latestRun.current) return;
    const remainingTime = Math.max(
      0,
      minimumLoadingTime - (performance.now() - loadingStartedAt.current),
    );
    setProgress((current) => ({
      ...current,
      label: "Finalizing your case file",
    }));
    clearTimeout(readyTimer.current);
    readyTimer.current = setTimeout(() => {
      if (runKey(nextWorld.seed, nextWorld.mode) !== latestRun.current) return;
      clearInterval(progressTimer.current);
      setWorld(nextWorld);
      rememberFamily(nextWorld.objective.family);
      setIsComplete(false);
      setQuery(nextWorld.objective.starterQuery);
      setProgress({ label: "Workspace ready", progress: 100 });
      setIsLoading(false);
    }, remainingTime);
  }

  useEffect(() => {
    const instance = new GameWorker();
    worker.current = instance;
    instance.onmessage = (event: MessageEvent<WorkerMessage>) => {
      const message = event.data;
      if (message.type === "progress")
        setProgress((current) => ({ ...current, label: message.label }));
      if (message.type === "ready") finishLoading(message.world);
      if (message.type === "result") {
        setResult(message.result);
        if (message.result.solved) setIsComplete(true);
        setError("");
      }
      if (message.type === "solution") setRevealedQuery(message.query);
      if (message.type === "error") setError(message.message);
    };
    return () => {
      clearTimeout(readyTimer.current);
      clearInterval(progressTimer.current);
      instance.terminate();
    };
  }, []);

  useEffect(() => {
    latestRun.current = runKey(seed, mode);
    loadingStartedAt.current = performance.now();
    startProgressTimer();
    localStorage.setItem(storageKey, seed);
    localStorage.setItem(modeStorageKey, mode);
    worker.current?.postMessage({ type: "initialize", seed, mode });
  }, [seed, mode]);

  function beginNewRun(nextMode: Difficulty) {
    const nextSeed = nextSeedFor(nextMode);
    latestRun.current = runKey(nextSeed, nextMode);
    startLoading();
    setIsDifficultyPickerOpen(false);
    setMode(nextMode);
    setSeed(nextSeed);
  }

  function executeQuery(action: "test" | "submit") {
    setError("");
    worker.current?.postMessage({
      type: action,
      query,
    });
  }

  function toggleSolution() {
    if (revealedQuery) {
      setRevealedQuery("");
      return;
    }
    worker.current?.postMessage({ type: "reveal" });
  }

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
        caseName={world.caseName}
        onOpenDebrief={() => setIsDebriefOpen(true)}
        onOpenNewRun={() => setIsDifficultyPickerOpen(true)}
      />
      <InvestigationBrief isComplete={isComplete} objective={world.objective} />
      <Workspace>
        <SchemaExplorer isComplete={isComplete} tables={world.tables} />
        <QueryWorkspace
          error={error}
          isComplete={isComplete}
          onQueryChange={setQuery}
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
          onSelect={beginNewRun}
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
    color: #e8e5dc;
    background: #111310;
    font-family: Inter, ui-sans-serif, system-ui, sans-serif;
    font-synthesis: none;
    text-rendering: optimizeLegibility;
  }

  * { box-sizing: border-box; }
  body { min-width: 320px; margin: 0; }
`;

const GameShell = styled.main`
  min-height: 100vh;
  padding: 32px;
  color: #e8e5dc;
  background: #111310;

  @media (max-width: 720px) {
    padding: 18px;
  }
`;

const Workspace = styled.section`
  display: grid;
  grid-template-columns: 252px minmax(0, 1fr);
  min-height: 600px;
  max-width: 1440px;
  margin: 0 auto;
  border: 1px solid #31372e;

  @media (max-width: 720px) {
    grid-template-columns: 1fr;
  }
`;

export default App;
