import type { Objective } from "../game/types";
import styled from "styled-components";
import { AnswerSpecification } from "./AnswerSpecification";
import { Eyebrow } from "./ui/Eyebrow";
import { Body, HeadingTwo } from "./ui/Structure";

type InvestigationBriefProps = {
  isComplete: boolean;
  objective: Objective;
};

export function InvestigationBrief({
  isComplete,
  objective,
}: InvestigationBriefProps) {
  return (
    <CaseFile>
      <Eyebrow>{isComplete ? "CASE COMPLETE" : "INVESTIGATION"}</Eyebrow>
      <BriefTitle>
        {isComplete ? "The case file is complete" : objective.title}
      </BriefTitle>
      <BriefCopy>
        {isComplete
          ? "Start a new run when you are ready to investigate another deterministic dataset."
          : objective.prompt}
      </BriefCopy>
      {!isComplete && <AnswerSpecification specification={objective.answer} />}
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
