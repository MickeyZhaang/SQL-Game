import type { HTMLAttributes } from "react";
import styled from "styled-components";

export function Eyebrow(props: HTMLAttributes<HTMLParagraphElement>) {
  return <Label {...props} />;
}

const Label = styled.p`
  margin-bottom: 9px;
  color: #9da594;
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: 0.14em;
`;
