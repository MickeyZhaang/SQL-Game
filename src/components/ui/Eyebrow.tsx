import type { HTMLAttributes } from "react";
import styled from "styled-components";
import { theme } from "./theme";

export function Eyebrow(props: HTMLAttributes<HTMLParagraphElement>) {
  return <Label {...props} />;
}

const Label = styled.p`
  margin: 0;
  color: ${theme.color.textMuted};
  font-size: ${theme.font.size.label};
  font-weight: 700;
  letter-spacing: ${theme.font.tracking.caps};
`;
