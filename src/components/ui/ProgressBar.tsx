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
  width: ${({ $variant }) =>
    $variant === "edge" ? "100%" : "min(420px, 100%)"};
  height: ${({ $variant }) => ($variant === "edge" ? "3px" : "4px")};
  margin: ${({ $variant }) => ($variant === "edge" ? "0" : "14px auto")};
  overflow: hidden;
  background: ${theme.color.borderStrong};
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
