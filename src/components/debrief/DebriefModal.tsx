import { useEffect, type ReactNode } from "react";
import styled from "styled-components";
import { AnswerSpecification } from "./AnswerSpecification";
import { DataModel } from "./DataModel";
import type { World } from "../../game/types";
import { Button } from "../ui/Button";
import { Eyebrow } from "../ui/Eyebrow";
import { Modal } from "../ui/Modal";
import {
  Body,
  Code,
  DataList,
  DataTerm,
  DataValue,
  HeadingThree,
  HeadingTwo,
  Stack,
} from "../ui/Structure";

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
  useEffect(() => {
    const handlekeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handlekeyDown);
    return () => window.removeEventListener("keydown", handlekeyDown);
  }, [onClose]);

  return (
    <Modal labelledBy="debrief-title" size="wide">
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
  gap: 24px;
  padding: 26px;
`;

const ModalTitle = styled(HeadingTwo)``;
const ContentSection = styled(Stack)`
  gap: 14px;
`;
const SectionTitle = styled(HeadingThree)``;
const StoryCopy = styled(Body)`
  color: #b5baaf;
  line-height: 1.55;
`;
const Details = styled(DataList)`
  display: grid;
  gap: 14px;
`;
const DetailRow = styled.div`
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
`;
const DetailName = styled(DataTerm)`
  color: #8f9689;
  font-size: 0.75rem;
`;
const DetailValue = styled(DataValue)`
  color: #e8e5dc;
  font-size: 0.82rem;
  text-align: right;
`;
const DialogHeading = styled(Stack)`
  gap: 9px;
`;

const StorySection = styled(Stack)`
  gap: 7px;
`;
