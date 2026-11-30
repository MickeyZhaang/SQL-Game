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

export function ToolbarButton(props: ButtonProps) {
  return <ToolbarSecondary {...props} />;
}

export function ToolbarPrimaryButton(props: ButtonProps) {
  return <ToolbarPrimary {...props} />;
}

const BaseButton = styled.button`
  padding: ${theme.button.base.padding};
  border: 1px solid;
  border-radius: ${theme.button.base.radius};
  cursor: pointer;
  font-size: ${theme.button.base.fontSize};

  &:hover {
    border-color: ${theme.button.base.hoverBorder};
  }
  &:disabled {
    cursor: not-allowed;
    opacity: ${theme.button.base.disabledOpacity};
  }
`;

const Secondary = styled(BaseButton)`
  padding: ${theme.button.secondary.padding};
  border-radius: ${theme.button.secondary.radius};
  color: ${theme.button.secondary.text};
  border-color: ${theme.button.secondary.border};
  background: ${theme.button.secondary.background};
  font-size: ${theme.button.secondary.fontSize};
`;

const Primary = styled(BaseButton)`
  padding: ${theme.button.primary.padding};
  border-radius: ${theme.button.primary.radius};
  color: ${theme.button.primary.text};
  border-color: ${theme.button.primary.border};
  background: ${theme.button.primary.background};
  font-size: ${theme.button.primary.fontSize};
  font-weight: ${theme.button.primary.fontWeight};
`;

const ToolbarSecondary = styled(Secondary)`
  font-weight: ${theme.button.toolbar.fontWeight};
  letter-spacing: ${theme.button.toolbar.letterSpacing};
`;

const ToolbarPrimary = styled(Primary)`
  letter-spacing: ${theme.button.toolbar.letterSpacing};
`;
