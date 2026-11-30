import type { Objective } from "../../game/types";
import styled from "styled-components";
import { Eyebrow } from "../ui/Eyebrow";
import { Body, HeadingTwo } from "../ui/Structure";

type InvestigationBriefProps = {
  objective: Objective;
};

export function InvestigationBrief({ objective }: InvestigationBriefProps) {
  return (
    <CaseFile>
      <Eyebrow>INVESTIGATION</Eyebrow>
      <BriefTitle>{objective.title}</BriefTitle>
      <BriefCopy>{objective.prompt}</BriefCopy>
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
