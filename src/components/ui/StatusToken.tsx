import type { HTMLAttributes, ReactNode } from "react";
import styled from "styled-components";
import { theme } from "./theme";

type StatusTone = "neutral" | "success" | "danger";

const toneColor: Record<StatusTone, string> = {
  neutral: theme.color.textMuted,
  success: theme.color.accent,
  danger: theme.color.danger,
};

type StatusTokenProps = HTMLAttributes<HTMLSpanElement> & {
  children: ReactNode;
  tone?: StatusTone;
};

export function StatusToken({
  children,
  tone = "neutral",
  ...props
}: StatusTokenProps) {
  return (
    <Token $tone={tone} role="status" {...props}>
      <Indicator />
      {children}
    </Token>
  );
}

const Token = styled.span<{ $tone: StatusTone }>`
  display: inline-flex;
  align-items: center;
  gap: ${theme.space.sm};
  padding: ${theme.space.xs} ${theme.space.sm};
  color: ${({ $tone }) => toneColor[$tone]};
  border: 1px solid currentColor;
  border-radius: ${theme.radius.pill};
  background: ${theme.color.surfaceRaised};
  font-size: ${theme.font.size.small};
  font-weight: 700;
  letter-spacing: ${theme.font.tracking.caps};
`;

const Indicator = styled.span`
  width: ${theme.space.xs};
  height: ${theme.space.xs};
  border-radius: 50%;
  background: currentColor;
`;
