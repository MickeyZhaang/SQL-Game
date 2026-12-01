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
  gap: ${theme.space.xxl};
  max-width: ${theme.layout.contentMaxWidth};
  margin: 0 auto ${theme.space.xxl};

  @media (max-width: ${theme.breakpoint.mobile}) {
    justify-content: flex-start;
  }
`;

const Controls = styled(Inline)`
  gap: ${theme.space.sm};
  flex-wrap: wrap;
  justify-content: flex-end;
  color: ${theme.color.textMuted};
  font-size: ${theme.font.size.detail};

  @media (max-width: ${theme.breakpoint.mobile}) {
    justify-content: flex-start;
  }
`;
