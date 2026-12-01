import styled from "styled-components";
import { Button, Inline, PrimaryButton, Tag, Tooltip, theme } from "../ui";

type RunHeaderProps = {
  playMode: "zen" | "game";
  streak: number;
  longestStreak: number;
  currency: number;
  protections: number;
  onOpenShop: () => void;
  onOpenNewRun: () => void;
};

export function RunHeader({
  playMode,
  streak,
  longestStreak,
  currency,
  protections,
  onOpenShop,
  onOpenNewRun,
}: RunHeaderProps) {
  return (
    <Header>
      <ProgressControls>
        {playMode === "game" ? (
          <>
            <ModeLabel>ROGUELITE</ModeLabel>
            <Tag>Beta</Tag>
            <Streak>
              STREAK <StreakValue>{streak}</StreakValue>
            </Streak>
          </>
        ) : (
          <ModeLabel>ZEN MODE</ModeLabel>
        )}
      </ProgressControls>
      <Controls>
        {playMode === "game" && (
          <>
            <Tooltip label={`Longest streak: ${longestStreak}`}>
              <IconStat>
                <StatIcon viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M3 17l6-6 4 4 8-8M16 7h5v5" />
                </StatIcon>
                {longestStreak}
              </IconStat>
            </Tooltip>
            <Tooltip label={`Credits: ${currency}`}>
              <IconStat>
                <StatIcon viewBox="0 0 24 24" aria-hidden="true">
                  <circle cx="12" cy="12" r="9" />
                  <path d="M12 6v12m3-9c-.5-1-1.5-1.5-3-1.5-2 0-3 1-3 2.5 0 3 6 1 6 4 0 1.5-1 2.5-3 2.5-1.5 0-2.5-.5-3-1.5" />
                </StatIcon>
                {currency}
              </IconStat>
            </Tooltip>
            <Tooltip label={`Streak protections: ${protections}`}>
              <IconStat>
                <StatIcon viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 2 20 5v6c0 5-3 8.5-8 11-5-2.5-8-6-8-11V5l8-3Z" />
                </StatIcon>
                {protections}
              </IconStat>
            </Tooltip>
            <Tooltip label="Open shop · ⌘ + B" focusable={false}>
              <Button onClick={onOpenShop}>Shop</Button>
            </Tooltip>
          </>
        )}
        <PrimaryButton onClick={onOpenNewRun}>Change Game</PrimaryButton>
      </Controls>
    </Header>
  );
}

const Header = styled.header`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${theme.space.xxl};
  max-width: ${theme.layout.contentMaxWidth};
  margin: 0 auto ${theme.space.xxl};

  @media (max-width: ${theme.breakpoint.mobile}) {
    flex-direction: column;
    align-items: stretch;
  }
`;

const ProgressControls = styled(Inline)`
  gap: ${theme.space.md};
  flex-wrap: wrap;
  align-items: center;
`;

const Controls = styled(Inline)`
  gap: ${theme.space.xxl};
  flex-wrap: wrap;
  justify-content: flex-end;
  color: ${theme.color.textMuted};
  font-size: ${theme.font.size.detail};

  @media (max-width: ${theme.breakpoint.mobile}) {
    justify-content: flex-start;
  }
`;

const Streak = styled.span`
  display: inline-flex;
  align-items: center;
  color: ${theme.color.textMuted};
  font-size: ${theme.font.size.body};
  line-height: ${theme.font.lineHeight.body};
  letter-spacing: ${theme.font.tracking.caps};
`;

const StreakValue = styled.strong`
  margin-left: ${theme.space.sm};
  color: ${theme.color.accent};
  font-size: inherit;
  letter-spacing: normal;
`;

const IconStat = styled.span`
  display: inline-flex;
  align-items: center;
  gap: ${theme.space.xs};
  color: ${theme.color.textSecondary};
  font-family: ${theme.font.family.mono};
  font-size: ${theme.font.size.detail};
`;

const StatIcon = styled.svg`
  width: 16px;
  height: 16px;
  fill: none;
  stroke: ${theme.color.accent};
  stroke-width: 1.7;
  stroke-linecap: round;
  stroke-linejoin: round;
`;

const ModeLabel = styled.span`
  color: ${theme.color.textMuted};
  font-size: ${theme.font.size.detail};
`;
