import styled from "styled-components";
import { Button, PrimaryButton } from "./ui/Button";
import { HeadingOne, Inline } from "./ui/Structure";

type RunHeaderProps = {
  caseName: string;
  onOpenDebrief: () => void;
  onOpenNewRun: () => void;
};

export function RunHeader({
  caseName,
  onOpenDebrief,
  onOpenNewRun,
}: RunHeaderProps) {
  return (
    <Header>
      <Title>{caseName}</Title>
      <Controls $gap="10px">
        <Button onClick={onOpenDebrief}>Debrief</Button>
        <PrimaryButton onClick={onOpenNewRun}>New run</PrimaryButton>
      </Controls>
    </Header>
  );
}

const Header = styled.header`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 24px;
  max-width: 1440px;
  margin: 0 auto 28px;

  @media (max-width: 720px) {
    display: block;
  }
`;

const Title = styled(HeadingOne)``;

const Controls = styled(Inline)`
  flex-wrap: wrap;
  justify-content: flex-end;
  color: #9da594;
  font-size: 0.85rem;

  @media (max-width: 720px) {
    justify-content: flex-start;
    margin-top: 18px;
  }
`;
