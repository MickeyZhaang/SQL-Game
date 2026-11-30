import styled from "styled-components";
import { Button, Inline, PrimaryButton, theme } from "../ui";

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
  gap: ${theme.space[24]};
  max-width: 1440px;
  margin: 0 auto 28px;

  @media (max-width: 720px) {
    justify-content: flex-start;
  }
`;

const Controls = styled(Inline)`
  gap: ${theme.space[10]};
  flex-wrap: wrap;
  justify-content: flex-end;
  color: ${theme.color.textSubtle};
  font-size: ${theme.fontSize.body};

  @media (max-width: 720px) {
    justify-content: flex-start;
  }
`;
