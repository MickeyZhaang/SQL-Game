import styled from "styled-components";
import type { AnswerSpecification as AnswerSpecificationValue } from "../../game/types";
import { Body, InsetPanel, theme } from "../ui";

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

const Specification = styled(InsetPanel)`
  gap: ${theme.space.sm};
`;

const SpecificationRow = styled.div`
  display: grid;
  grid-template-columns: 64px minmax(0, 1fr);
  gap: ${theme.space.md};
  align-items: baseline;
`;

const SpecificationLabel = styled(Body)`
  color: ${theme.color.textMuted};
  font-size: ${theme.font.size.label};
  font-weight: 700;
  letter-spacing: ${theme.font.tracking.caps};
  text-transform: uppercase;
`;

const SpecificationValue = styled(Body)`
  color: ${theme.color.textSecondary};
  font-size: ${theme.font.size.detail};
`;
