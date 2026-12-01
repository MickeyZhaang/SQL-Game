import type { ButtonHTMLAttributes } from "react";
import styled from "styled-components";
import { theme } from "./theme";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement>;

export function Button(props: ButtonProps) {
  return <Secondary {...props} />;
}

export function PrimaryButton(props: ButtonProps) {
  return <Primary {...props} />;
}

const BaseButton = styled.button`
  padding: ${theme.space.sm} ${theme.space.md};
  border: 1px solid;
  border-radius: ${theme.radius.default};
  cursor: pointer;
  font-size: ${theme.font.size.button};
  font-weight: 700;
  letter-spacing: ${theme.font.tracking.caps};
  text-transform: uppercase;

  &:hover {
    border-color: ${theme.color.accent};
  }
  &:disabled {
    cursor: not-allowed;
    opacity: 0.5;
  }
`;

const Secondary = styled(BaseButton)`
  color: ${theme.color.text};
  border-color: ${theme.color.borderStrong};
  background: transparent;
`;

const Primary = styled(BaseButton)`
  color: ${theme.color.canvas};
  border-color: ${theme.color.accent};
  background: ${theme.color.accent};
`;
