import type { HTMLAttributes } from "react";
import styled from "styled-components";
import { theme } from "./theme";

export function Shortcut(props: HTMLAttributes<HTMLElement>) {
  return <Key {...props} />;
}

const Key = styled.kbd`
  margin-left: ${theme.space.sm};
  color: ${theme.color.accentMuted};
  font-family: inherit;
`;
