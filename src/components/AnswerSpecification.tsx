import styled from "styled-components";
import type { AnswerSpecification as AnswerSpecificationValue } from "../game/types";
import { Body, Stack } from "./ui/Structure";

type AnswerSpecificationProps = {
  specification: AnswerSpecificationValue;
};

export function AnswerSpecification({
  specification,
}: AnswerSpecificationProps) {
  return (
    <Specification>
      <SpecificationRow>
        <SpecificationLabel>Columns</SpecificationLabel>
        <SpecificationValue>
          {specification.columns.join(" → ")}
        </SpecificationValue>
      </SpecificationRow>
      <SpecificationRow>
        <SpecificationLabel>Rows</SpecificationLabel>
        <SpecificationValue>{specification.rowMeaning}</SpecificationValue>
      </SpecificationRow>
      {specification.ordering && (
        <SpecificationRow>
          <SpecificationLabel>Order</SpecificationLabel>
          <SpecificationValue>{specification.ordering}</SpecificationValue>
        </SpecificationRow>
      )}
      {specification.valueNotes?.map((note) => (
        <SpecificationRow key={note}>
          <SpecificationLabel>Values</SpecificationLabel>
          <SpecificationValue>{note}</SpecificationValue>
        </SpecificationRow>
      ))}
    </Specification>
  );
}

const Specification = styled(Stack)`
  gap: 7px;
  max-width: 760px;
  margin-top: 16px;
  padding-top: 14px;
  border-top: 1px solid #31372e;
`;

const SpecificationRow = styled.div`
  display: grid;
  grid-template-columns: 64px minmax(0, 1fr);
  gap: 12px;
  align-items: baseline;
`;

const SpecificationLabel = styled(Body)`
  color: #8f9689;
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
`;

const SpecificationValue = styled(Body)`
  color: #aeb5a6;
  font-size: 0.78rem;
  line-height: 1.45;
`;
