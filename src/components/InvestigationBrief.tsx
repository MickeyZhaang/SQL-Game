import type { Objective } from "../game/types";
import styled from "styled-components";
import { Eyebrow } from "./ui/Eyebrow";
import { Body, HeadingTwo } from "./ui/Structure";

type InvestigationBriefProps = {
  isComplete: boolean;
  objective: Objective;
  objectiveCount: number;
  objectiveIndex: number;
};

export function InvestigationBrief({
  isComplete,
  objective,
  objectiveCount,
  objectiveIndex,
}: InvestigationBriefProps) {
  return (
    <CaseFile>
      <Eyebrow>
        {isComplete
          ? "CASE COMPLETE"
          : `INVESTIGATION ${String(objectiveIndex + 1).padStart(2, "0")} / ${String(objectiveCount).padStart(2, "0")}`}
      </Eyebrow>
      <BriefTitle>
        {isComplete ? "The case file is complete" : objective.title}
      </BriefTitle>
      <BriefCopy>
        {isComplete
          ? "Start another run to investigate a new deterministic dataset."
          : objective.prompt}
      </BriefCopy>
    </CaseFile>
  );
}

const CaseFile = styled.section`
  max-width: 1440px;
  margin: 0 auto 18px;
  padding: 20px;
  border: 1px solid #31372e;
  border-left: 3px solid #d6e68e;
  background: #191c17;
`;

const BriefTitle = styled(HeadingTwo)`
  margin-top: 10px;
`;

const BriefCopy = styled(Body)`
  max-width: 680px;
  margin-top: 8px;
  color: #c3c6bd;
  line-height: 1.5;
`;
