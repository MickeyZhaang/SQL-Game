import type { Objective, QueryStatus } from "../../game/types";
import styled from "styled-components";
import {
  Body,
  Button,
  Eyebrow,
  HeadingTwo,
  Inline,
  StatusToken,
  theme,
} from "../ui";

type InvestigationBriefProps = {
  queryStatus: QueryStatus;
  objective: Objective;
  onOpenDebrief: () => void;
};

const queryStatusPresentation = {
  "in-progress": { label: "In progress", tone: "neutral" },
  success: { label: "Success", tone: "success" },
  "try-again": { label: "Try again", tone: "danger" },
} as const satisfies Record<
  QueryStatus,
  { label: string; tone: "neutral" | "success" | "danger" }
>;

export function InvestigationBrief({
  queryStatus,
  objective,
  onOpenDebrief,
}: InvestigationBriefProps) {
  const status = queryStatusPresentation[queryStatus];

  return (
    <CaseFile>
      <BriefHeading>
        <Eyebrow>INVESTIGATION</Eyebrow>
        <StatusToken tone={status.tone}>{status.label}</StatusToken>
      </BriefHeading>
      <BriefTitle>{objective.title}</BriefTitle>
      <BriefCopy>{objective.prompt}</BriefCopy>
      <BriefFooter>
        <DebriefButton onClick={onOpenDebrief}>Debrief</DebriefButton>
      </BriefFooter>
    </CaseFile>
  );
}

const CaseFile = styled.section`
  max-width: ${theme.layout.contentMaxWidth};
  margin: 0 auto ${theme.space.lg};
  padding: ${theme.space.xl};
  border: 1px solid ${theme.color.border};
  border-left: 3px solid ${theme.color.accent};
  border-radius: ${theme.radius.default};
  background: ${theme.color.surfaceRaised};
`;

const BriefHeading = styled(Inline)`
  justify-content: space-between;
  gap: ${theme.space.lg};
`;

const BriefTitle = styled(HeadingTwo)`
  margin-top: ${theme.space.sm};
`;

const BriefCopy = styled(Body)`
  max-width: 42rem;
  margin-top: ${theme.space.sm};
  color: ${theme.color.textSecondary};
`;

const BriefFooter = styled.div`
  display: flex;
  justify-content: flex-start;
  margin-top: ${theme.space.lg};
`;

const DebriefButton = styled(Button)`
  padding: ${theme.space.md} ${theme.space.lg};
  font-size: ${theme.font.size.small};
`;
