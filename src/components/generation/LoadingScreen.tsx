import type { GenerationProgress } from "../../game/types";
import { GenerationLabel as StageLabel } from "./GenerationLabel";
import type { Difficulty } from "../../game/types";
import styled from "styled-components";
import { Body, Code, Eyebrow, HeadingOne, ProgressBar, theme } from "../ui";

type LoadingScreenProps = {
  mode: Difficulty;
  progress: GenerationProgress;
  seed: string;
};

export function LoadingScreen({ mode, progress, seed }: LoadingScreenProps) {
  return (
    <Shell>
      <Eyebrow>SQL GAME / RUN INITIALIZATION</Eyebrow>
      <LoadingTitle>
        Building a <Code>{mode}</Code> world from <Code>{seed}</Code>
      </LoadingTitle>
      <LoadingCopy>
        <StageLabel stage={progress.stage} />
      </LoadingCopy>
      <ProgressFrame>
        <ProgressBar value={progress.progress} />
      </ProgressFrame>
      <LoadingNote>
        This exact dataset can be restarted or shared using its seed.
      </LoadingNote>
    </Shell>
  );
}

const Shell = styled.main`
  display: grid;
  min-height: 100vh;
  padding: ${theme.space.xxxl};
  color: ${theme.color.text};
  background: ${theme.color.canvas};
  place-content: center;
  text-align: center;
`;

const LoadingTitle = styled(HeadingOne)`
  max-width: 42rem;
  margin: ${theme.space.sm} auto 0;
`;
const LoadingCopy = styled(Body)`
  margin-top: ${theme.space.xxxl};
  color: ${theme.color.textSecondary};
`;
const ProgressFrame = styled.div`
  width: min(26.25rem, 100%);
  margin: ${theme.space.md} auto;
`;
const LoadingNote = styled(Body)`
  color: ${theme.color.textDim};
  font-size: ${theme.font.size.detail};
`;
