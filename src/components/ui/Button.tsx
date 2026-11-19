import type { ButtonHTMLAttributes } from "react";
import styled from "styled-components";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement>;

export function Button(props: ButtonProps) {
  return <BaseButton {...props} />;
}

export function PrimaryButton(props: ButtonProps) {
  return <Primary {...props} />;
}

const BaseButton = styled.button`
  padding: 9px 13px;
  border: 1px solid #3b4138;
  border-radius: 5px;
  color: #e8e5dc;
  background: transparent;
  cursor: pointer;

  &:hover {
    border-color: #b9c27e;
  }
  &:disabled {
    cursor: not-allowed;
    opacity: 0.5;
  }
`;

const Primary = styled(BaseButton)`
  color: #10120e;
  border-color: #d6e68e;
  background: #d6e68e;
  font-weight: 700;
`;
