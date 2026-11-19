import type { HTMLAttributes } from "react";
import styled from "styled-components";

export function Shortcut(props: HTMLAttributes<HTMLElement>) {
  return <Key {...props} />;
}

const Key = styled.kbd`
  margin-left: 8px;
  color: #536037;
  font-family: inherit;
`;
