import type { HTMLAttributes, ReactNode } from "react";
import styled from "styled-components";
import { theme } from "./theme";

type TagProps = HTMLAttributes<HTMLSpanElement> & { children: ReactNode };

export function Tag({ children, ...props }: TagProps) {
  return <Label {...props}>{children}</Label>;
}

const Label = styled.span`
  display: inline-flex;
  align-items: center;
  padding: ${theme.space.xs} ${theme.space.sm};
  color: ${theme.color.accent};
  border: 1px solid ${theme.color.accentMuted};
  border-radius: ${theme.radius.pill};
  background: ${theme.color.surfaceRaised};
  font-size: ${theme.font.size.button};
  font-weight: 700;
  letter-spacing: ${theme.font.tracking.caps};
  line-height: 1;
  text-transform: uppercase;
`;
