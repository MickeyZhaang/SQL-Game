import type { HTMLAttributes, ReactNode } from "react";
import styled from "styled-components";
import { theme } from "./theme";

type StatusTone = keyof typeof theme.statusToken.tone;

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
  gap: ${theme.statusToken.gap};
  padding: ${theme.statusToken.padding};
  color: ${({ $tone }) => theme.statusToken.tone[$tone].text};
  border: 1px solid ${({ $tone }) => theme.statusToken.tone[$tone].border};
  border-radius: ${theme.statusToken.radius};
  background: ${({ $tone }) => theme.statusToken.tone[$tone].background};
  font-size: ${theme.statusToken.fontSize};
  font-weight: ${theme.statusToken.fontWeight};
  letter-spacing: ${theme.statusToken.letterSpacing};
`;

const Indicator = styled.span`
  width: ${theme.statusToken.indicatorSize};
  height: ${theme.statusToken.indicatorSize};
  border-radius: 50%;
  background: currentColor;
`;
