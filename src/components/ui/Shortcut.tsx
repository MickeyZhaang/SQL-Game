import type { HTMLAttributes } from "react";
import styled from "styled-components";
import { theme } from "./theme";

export function Shortcut(props: HTMLAttributes<HTMLElement>) {
  return <Key {...props} />;
}

const Key = styled.kbd`
  margin-left: 8px;
  color: ${theme.color.accentDark};
  font-family: inherit;
`;
