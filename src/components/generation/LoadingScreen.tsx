import type { GenerationProgress } from "../../game/types";
import { GenerationLabel as StageLabel } from "./GenerationLabel";
import type { Difficulty } from "../../game/types";
import styled from "styled-components";
import { Eyebrow } from "../ui/Eyebrow";
import { ProgressBar } from "../ui/ProgressBar";
import { Body, Code, HeadingOne } from "../ui/Structure";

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
  padding: 28px;
  color: #e8e5dc;
  background: #111310;
  place-content: center;
  text-align: center;
`;

const LoadingTitle = styled(HeadingOne)`
  max-width: 660px;
  margin: 0 auto;
`;
const LoadingCopy = styled(Body)`
  margin-top: 36px;
  color: #c3c6bd;
`;
const LoadingNote = styled(Body)`
  color: #7f8779;
  font-size: 0.8rem;
`;
