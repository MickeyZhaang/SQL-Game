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
      <ProgressBar value={progress.progress} />
      <LoadingNote>
        This exact dataset can be restarted or shared using its seed.
      </LoadingNote>
    </Shell>
  );
}

const Shell = styled.main`
  display: grid;
  min-height: 100vh;
  padding: ${theme.space[28]};
  color: ${theme.color.text};
  background: ${theme.color.canvas};
  place-content: center;
  text-align: center;
`;

const LoadingTitle = styled(HeadingOne)`
  max-width: 660px;
  margin: 0 auto;
`;
const LoadingCopy = styled(Body)`
  margin-top: 36px;
  color: ${theme.color.textSecondary};
`;
const LoadingNote = styled(Body)`
  color: ${theme.color.textDim};
  font-size: ${theme.fontSize.body};
`;
