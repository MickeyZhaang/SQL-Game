import type { ButtonHTMLAttributes } from "react";
import styled from "styled-components";
import { theme } from "./theme";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement>;

export function Button(props: ButtonProps) {
  return <BaseButton {...props} />;
}

export function PrimaryButton(props: ButtonProps) {
  return <Primary {...props} />;
}

const BaseButton = styled.button`
  padding: ${theme.button.secondary.padding};
  border: 1px solid ${theme.button.secondary.border};
  border-radius: ${theme.radius.control};
  color: ${theme.button.secondary.text};
  background: ${theme.button.secondary.background};
  cursor: pointer;
  font-size: ${theme.fontSize.button};

  &:hover {
    border-color: ${theme.color.borderHover};
  }
  &:disabled {
    cursor: not-allowed;
    opacity: 0.5;
  }
`;

const Primary = styled(BaseButton)`
  color: ${theme.button.primary.text};
  border-color: ${theme.button.primary.border};
  background: ${theme.button.primary.background};
  font-weight: 700;
`;
