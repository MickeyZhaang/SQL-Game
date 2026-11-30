import styled from "styled-components";
import { Button, PrimaryButton } from "../ui/Button";
import { Inline } from "../ui/Structure";

type RunHeaderProps = {
  onOpenDebrief: () => void;
  onOpenNewRun: () => void;
};

export function RunHeader({ onOpenDebrief, onOpenNewRun }: RunHeaderProps) {
  return (
    <Header>
      <Controls>
        <Button onClick={onOpenDebrief}>Debrief</Button>
        <PrimaryButton onClick={onOpenNewRun}>New run</PrimaryButton>
      </Controls>
    </Header>
  );
}

const Header = styled.header`
  display: flex;
  align-items: flex-start;
  justify-content: flex-end;
  gap: 24px;
  max-width: 1440px;
  margin: 0 auto 28px;

  @media (max-width: 720px) {
    justify-content: flex-start;
  }
`;

const Controls = styled(Inline)`
  gap: 10px;
  flex-wrap: wrap;
  justify-content: flex-end;
  color: #9da594;
  font-size: 0.85rem;

  @media (max-width: 720px) {
    justify-content: flex-start;
  }
`;
