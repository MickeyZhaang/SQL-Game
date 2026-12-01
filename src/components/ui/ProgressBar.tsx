import styled from "styled-components";
import { theme } from "./theme";

type ProgressBarProps = {
  value: number;
};

export function ProgressBar({ value }: ProgressBarProps) {
  return (
    <Track>
      <Fill $value={value} />
    </Track>
  );
}

const Track = styled.div`
  width: 100%;
  height: ${theme.space.xs};
  overflow: hidden;
  background: ${theme.color.border};
`;

const Fill = styled.span<{ $value: number }>`
  display: block;
  width: 100%;
  height: 100%;
  background: ${theme.color.accent};
  transform: scaleX(
    ${({ $value }) => Math.max(0, Math.min(100, $value)) / 100}
  );
  transform-origin: left center;
  transition: transform 140ms linear;
  will-change: transform;
`;
