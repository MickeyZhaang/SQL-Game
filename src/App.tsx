import { useEffect, useRef, useState } from "react";
import styled, { createGlobalStyle } from "styled-components";
import { DebriefModal } from "./components/DebriefModal";
import { DifficultyModal } from "./components/DifficultyModal";
import { InvestigationBrief } from "./components/InvestigationBrief";
import { LoadingScreen } from "./components/LoadingScreen";
import { QueryWorkspace } from "./components/QueryWorkspace";
import { RunHeader } from "./components/RunHeader";
import { SchemaExplorer } from "./components/SchemaExplorer";
import type { StatusTokenStatus } from "./components/ui/StatusToken";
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
const minimumLoadingTime = 1000;
const maximumLoadingTime = 2000;

function newSeed() {
  return crypto.randomUUID().slice(0, 8);
}

function randomLoadingTime() {
  const value = crypto.getRandomValues(new Uint32Array(1))[0];
  return (
    minimumLoadingTime + (value % (maximumLoadingTime - minimumLoadingTime + 1))
  );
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

type GenerationPresentation = "foreground" | "background";

function App() {
  const worker = useRef<Worker | null>(null);
  const loadingStartedAt = useRef(0);
  const loadingDuration = useRef(minimumLoadingTime);
  const loadingGate = useRef<
    | {
        promise: Promise<void>;
        release: () => void;
        run: string;
      }
    | undefined
  >(undefined);
  const pendingRun = useRef<
    | {
        mode: Difficulty;
        presentation: GenerationPresentation;
        run: string;
        seed: string;
      }
    | undefined
  >(undefined);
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
  const initialRun = useRef({ mode, seed });
  const currentMode = useRef(mode);
  const [world, setWorld] = useState<World | null>(null);
  const [isComplete, setIsComplete] = useState(false);
  const [progress, setProgress] = useState({
    label: "Preparing your case file",
    progress: 0,
  });
  const [query, setQuery] = useState("");
  const [queryStatus, setQueryStatus] =
    useState<StatusTokenStatus>("in-progress");
  const [result, setResult] = useState<QueryResult | null>(null);
  const [revealedQuery, setRevealedQuery] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isGeneratingNextRun, setIsGeneratingNextRun] = useState(false);
  const [isDifficultyPickerOpen, setIsDifficultyPickerOpen] = useState(false);
  const [isDebriefOpen, setIsDebriefOpen] = useState(false);

  function startProgressTimer() {
    clearInterval(progressTimer.current);
    progressTimer.current = setInterval(() => {
      const elapsed = performance.now() - loadingStartedAt.current;
      const timedProgress = Math.min(
        96,
        5 + Math.round((elapsed / loadingDuration.current) * 91),
      );
      setProgress((current) => ({ ...current, progress: timedProgress }));
    }, 100);
  }

  function openGenerationGate(run: string) {
    loadingGate.current?.release();
    clearTimeout(readyTimer.current);
    let release: () => void = () => {};
    const promise = new Promise<void>((resolve) => {
      release = resolve;
    });
    loadingDuration.current = randomLoadingTime();
    loadingGate.current = { promise, release, run };
    readyTimer.current = setTimeout(release, loadingDuration.current);
    loadingStartedAt.current = performance.now();
    startProgressTimer();
  }

  function startGeneration(
    nextSeed: string,
    nextMode: Difficulty,
    presentation: GenerationPresentation,
  ) {
    const run = runKey(nextSeed, nextMode);
    openGenerationGate(run);
    pendingRun.current = {
      mode: nextMode,
      presentation,
      run,
      seed: nextSeed,
    };
    setIsGeneratingNextRun(presentation === "background");
    if (presentation === "foreground") {
      setSeed(nextSeed);
      setMode(nextMode);
      setIsLoading(true);
      setResult(null);
      setQueryStatus("in-progress");
      setRevealedQuery("");
      setError("");
    }
    setProgress({ label: "Preparing your case file", progress: 5 });
    worker.current?.postMessage({
      type: "initialize",
      seed: nextSeed,
      mode: nextMode,
    });
  }

  async function finishGeneration(nextWorld: World) {
    const nextRun = runKey(nextWorld.seed, nextWorld.mode);
    const gate = loadingGate.current;
    if (pendingRun.current?.run !== nextRun || gate?.run !== nextRun) return;
    setProgress((current) => ({
      ...current,
      label: "Finalizing your case file",
    }));
    await Promise.all([Promise.resolve(nextWorld), gate.promise]);
    if (pendingRun.current?.run !== nextRun) return;
    clearInterval(progressTimer.current);
    pendingRun.current = undefined;
    loadingGate.current = undefined;
    setWorld(nextWorld);
    rememberFamily(nextWorld.objective.family);
    currentMode.current = nextWorld.mode;
    setSeed(nextWorld.seed);
    setMode(nextWorld.mode);
    setIsComplete(false);
    setQuery(nextWorld.objective.starterQuery);
    setResult(null);
    setQueryStatus("in-progress");
    setRevealedQuery("");
    setError("");
    setProgress({ label: "Workspace ready", progress: 100 });
    setIsLoading(false);
    setIsGeneratingNextRun(false);
    localStorage.setItem(storageKey, nextWorld.seed);
    localStorage.setItem(modeStorageKey, nextWorld.mode);
  }

  function startNextRun() {
    if (pendingRun.current) return;
    const nextMode = currentMode.current;
    startGeneration(nextSeedFor(nextMode), nextMode, "background");
  }

  useEffect(() => {
    const instance = new GameWorker();
    worker.current = instance;
    instance.onmessage = (event: MessageEvent<WorkerMessage>) => {
      const message = event.data;
      if (
        message.type === "progress" &&
        message.runId === pendingRun.current?.run
      )
        setProgress((current) => ({ ...current, label: message.label }));
      if (message.type === "ready") finishGeneration(message.world);
      if (message.type === "result") {
        setResult(message.result);
        setQueryStatus(
          message.result.submitted
            ? message.result.solved
              ? "success"
              : "try-again"
            : "in-progress",
        );
        if (message.result.solved) {
          setIsComplete(true);
          startNextRun();
        }
        setError("");
      }
      if (message.type === "solution") setRevealedQuery(message.query);
      if (
        message.type === "error" &&
        (!message.runId || message.runId === pendingRun.current?.run)
      ) {
        setError(message.message);
        if (!message.runId) setQueryStatus("try-again");
        if (message.runId) {
          const presentation = pendingRun.current?.presentation;
          loadingGate.current?.release();
          clearTimeout(readyTimer.current);
          clearInterval(progressTimer.current);
          loadingGate.current = undefined;
          pendingRun.current = undefined;
          setIsGeneratingNextRun(false);
          if (presentation === "foreground")
            setProgress({ label: message.message, progress: 100 });
        }
      }
    };
    const initial = initialRun.current;
    const initialRunKey = runKey(initial.seed, initial.mode);
    openGenerationGate(initialRunKey);
    pendingRun.current = {
      mode: initial.mode,
      presentation: "foreground",
      run: initialRunKey,
      seed: initial.seed,
    };
    instance.postMessage({
      type: "initialize",
      seed: initial.seed,
      mode: initial.mode,
    });
    return () => {
      loadingGate.current?.release();
      loadingGate.current = undefined;
      pendingRun.current = undefined;
      clearTimeout(readyTimer.current);
      clearInterval(progressTimer.current);
      instance.terminate();
    };
  }, []);

  function beginNewRun(nextMode: Difficulty) {
    const nextSeed = nextSeedFor(nextMode);
    startGeneration(nextSeed, nextMode, "foreground");
    setIsDifficultyPickerOpen(false);
  }

  function executeQuery(action: "test" | "submit") {
    setError("");
    setQueryStatus("in-progress");
    worker.current?.postMessage({
      type: action,
      query,
    });
  }

  function updateQuery(nextQuery: string) {
    setQuery(nextQuery);
    setError("");
    setQueryStatus("in-progress");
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
          generationProgress={isGeneratingNextRun ? progress : null}
          isComplete={isComplete}
          onQueryChange={updateQuery}
          onRevealToggle={toggleSolution}
          onRun={executeQuery}
          query={query}
          queryStatus={queryStatus}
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
