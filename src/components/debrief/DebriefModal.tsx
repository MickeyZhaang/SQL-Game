import type { ReactNode } from "react";
import styled from "styled-components";
import { AnswerSpecification } from "./AnswerSpecification";
import { DataModel } from "./DataModel";
import type { World } from "../../game/types";
import {
  Body,
  Button,
  Code,
  DataList,
  DataTerm,
  DataValue,
  HeadingThree,
  HeadingTwo,
  Eyebrow,
  Modal,
  Stack,
  theme,
} from "../ui";

type DebriefModalProps = {
  isComplete: boolean;
  onClose: () => void;
  world: World;
};

export function DebriefModal({
  isComplete,
  onClose,
  world,
}: DebriefModalProps) {
  return (
    <Modal labelledBy="debrief-title" onClose={onClose} size="wide">
      <Dialog>
        <DialogHeading>
          <Eyebrow>RUN DEBRIEF</Eyebrow>
          <ModalTitle id="debrief-title">{world.caseName}</ModalTitle>
        </DialogHeading>
        <ContentSection>
          <SectionTitle>Run details</SectionTitle>
          <Details>
            <Detail label="Seed">
              <Code>{world.seed}</Code>
            </Detail>
            <Detail label="Generator">
              <Code>v{world.generationVersion}</Code>
            </Detail>
            <Detail label="Case">
              <Code>{world.caseId}</Code>
            </Detail>
            <Detail label="Difficulty">{world.mode}</Detail>
            <Detail label="Status">{isComplete ? "Closed" : "Open"}</Detail>
          </Details>
        </ContentSection>
        <StorySection>
          <SectionTitle>Story</SectionTitle>
          <StoryCopy>{world.caseStory}</StoryCopy>
        </StorySection>
        <StorySection>
          <SectionTitle>What we are looking for...</SectionTitle>
          <AnswerSpecification specification={world.objective.answer} />
        </StorySection>
        <StorySection>
          <SectionTitle>Data model</SectionTitle>
          <StoryCopy>{world.caseSummary}</StoryCopy>
          <DataModel
            tables={world.tables}
            relationships={world.relationships}
          />
        </StorySection>
        <Button onClick={onClose}>Return to run</Button>
      </Dialog>
    </Modal>
  );
}

function Detail({ children, label }: { children: ReactNode; label: string }) {
  return (
    <DetailRow>
      <DetailName>{label}</DetailName>
      <DetailValue>{children}</DetailValue>
    </DetailRow>
  );
}

const Dialog = styled(Stack)`
  gap: ${theme.space[24]};
  padding: ${theme.space[26]};
`;

const ModalTitle = styled(HeadingTwo)``;
const ContentSection = styled(Stack)`
  gap: ${theme.space[14]};
`;
const SectionTitle = styled(HeadingThree)``;
const StoryCopy = styled(Body)`
  color: ${theme.color.textSecondary};
  line-height: 1.55;
`;
const Details = styled(DataList)`
  display: grid;
  gap: ${theme.space[14]};
`;
const DetailRow = styled.div`
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: ${theme.space[12]};
`;
const DetailName = styled(DataTerm)`
  color: ${theme.color.textFaint};
  font-size: ${theme.fontSize.small};
`;
const DetailValue = styled(DataValue)`
  color: ${theme.color.text};
  font-size: ${theme.fontSize.value};
  text-align: right;
`;
const DialogHeading = styled(Stack)`
  gap: ${theme.space[9]};
`;

const StorySection = styled(Stack)`
  gap: ${theme.space[7]};
`;
