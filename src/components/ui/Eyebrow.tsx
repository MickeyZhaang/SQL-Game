import type { HTMLAttributes } from "react";
import styled from "styled-components";
import { theme } from "./theme";

export function Eyebrow(props: HTMLAttributes<HTMLParagraphElement>) {
  return <Label {...props} />;
}

const Label = styled.p`
  margin-bottom: 9px;
  color: ${theme.color.textSubtle};
  font-size: ${theme.fontSize.eyebrow};
  font-weight: 700;
  letter-spacing: 0.14em;
`;
