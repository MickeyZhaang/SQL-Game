import styled from "styled-components";
import { theme } from "./theme";

type ProgressBarProps = {
  value: number;
  variant?: "centered" | "edge";
};

export function ProgressBar({ value, variant = "centered" }: ProgressBarProps) {
  return (
    <Track $variant={variant}>
      <Fill $value={value} />
    </Track>
  );
}

const Track = styled.div<{ $variant: "centered" | "edge" }>`
  width: ${({ $variant }) => theme.progressBar[$variant].width};
  height: ${({ $variant }) => theme.progressBar[$variant].height};
  margin: ${({ $variant }) => theme.progressBar[$variant].margin};
  overflow: hidden;
  background: ${theme.progressBar.track};
`;

const Fill = styled.span<{ $value: number }>`
  display: block;
  width: 100%;
  height: 100%;
  background: ${theme.progressBar.fill};
  transform: scaleX(
    ${({ $value }) => Math.max(0, Math.min(100, $value)) / 100}
  );
  transform-origin: left center;
  transition: ${theme.progressBar.transition};
  will-change: transform;
`;
