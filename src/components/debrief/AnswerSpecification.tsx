import styled from "styled-components";
import type { AnswerSpecification as AnswerSpecificationValue } from "../../game/types";
import { Body, Stack, theme } from "../ui";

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
  gap: ${theme.space[9]};
  padding: ${theme.space[16]};
  border: 1px solid ${theme.color.borderSubtle};
  background: ${theme.color.surface};
`;

const SpecificationRow = styled.div`
  display: grid;
  grid-template-columns: 64px minmax(0, 1fr);
  gap: ${theme.space[12]};
  align-items: baseline;
`;

const SpecificationLabel = styled(Body)`
  color: ${theme.color.textFaint};
  font-size: ${theme.fontSize.metadata};
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
`;

const SpecificationValue = styled(Body)`
  color: ${theme.color.textMuted};
  font-size: ${theme.fontSize.detail};
  line-height: 1.45;
`;
