import type { ReactNode } from "react";
import styled from "styled-components";
import type { World } from "../game/types";
import { Button } from "./ui/Button";
import { Eyebrow } from "./ui/Eyebrow";
import { Modal } from "./ui/Modal";
import {
  Body,
  Code,
  DataList,
  DataTerm,
  DataValue,
  HeadingThree,
  HeadingTwo,
  Stack,
  UnorderedList,
} from "./ui/Structure";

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
    <Modal labelledBy="debrief-title" size="wide">
      <Dialog $gap="24px">
        <Stack $gap="9px">
          <Eyebrow>RUN DEBRIEF</Eyebrow>
          <ModalTitle id="debrief-title">{world.caseName}</ModalTitle>
        </Stack>
        <ContentSection $gap="14px">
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
        <ContentSection $gap="7px">
          <SectionTitle>Story</SectionTitle>
          <StoryCopy>{world.caseStory}</StoryCopy>
        </ContentSection>
        <ContentSection $gap="7px">
          <SectionTitle>Data model</SectionTitle>
          <StoryCopy>{world.caseSummary}</StoryCopy>
          <ModelTree $gap="15px">
            {world.tables.map((table) => (
              <ModelBranch $gap="6px" key={table.name}>
                <ModelHeader>
                  <TableName>{table.name}</TableName>
                  <RowCount>{table.rowCount} rows</RowCount>
                </ModelHeader>
                <ColumnList>
                  {table.columns.map((column) => {
                    const target = relationshipTarget(
                      table.name,
                      column,
                      world.relationships,
                    );
                    return (
                      <ColumnEntry key={column}>
                        <ColumnName>{column}</ColumnName>
                        {target && <Relationship> → {target}</Relationship>}
                      </ColumnEntry>
                    );
                  })}
                </ColumnList>
              </ModelBranch>
            ))}
          </ModelTree>
        </ContentSection>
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

function relationshipTarget(
  table: string,
  column: string,
  relationships: World["relationships"],
) {
  const relationship = relationships.find(
    (entry) => entry.fromTable === table && entry.fromColumn === column,
  );
  return relationship
    ? `${relationship.toTable}.${relationship.toColumn}`
    : undefined;
}

const Dialog = styled(Stack)`
  padding: 26px;
`;

const ModalTitle = styled(HeadingTwo)``;
const ContentSection = styled(Stack)``;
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
const ModelTree = styled(Stack)`
  padding: 14px 16px;
  border: 1px solid #30352d;
  background: #151714;
  font-family: ui-monospace, monospace;
`;
const ModelBranch = styled(Stack)``;
const ModelHeader = styled.div`
  display: flex;
  justify-content: space-between;
  gap: 12px;
`;
const TableName = styled.strong``;
const RowCount = styled.span`
  color: #7f8779;
  font-size: 0.7rem;
`;
const ColumnList = styled(UnorderedList)`
  margin-left: 14px;
  padding-left: 12px;
  border-left: 1px solid #3b4138;
`;
const ColumnEntry = styled.li`
  display: flex;
  gap: 4px;
  padding: 2px 0;
  color: #8f9689;
  font-size: 0.72rem;

  &::before {
    color: #596052;
    content: "─";
  }
`;
const ColumnName = styled(Code)`
  padding: 0;
  color: #aeb5a6;
  background: transparent;
  font-size: inherit;
`;
const Relationship = styled.span`
  color: #d6e68e;
`;
