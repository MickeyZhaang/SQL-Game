import type { ChangeEvent, KeyboardEvent } from "react";
import styled from "styled-components";
import { theme } from "./theme";

type SqlEditorProps = {
  disabled: boolean;
  onChange: (query: string) => void;
  onSubmit: () => void;
  onTest: () => void;
  value: string;
};

export function SqlEditor({
  disabled,
  onChange,
  onSubmit,
  onTest,
  value,
}: SqlEditorProps) {
  function handleChange(event: ChangeEvent<HTMLTextAreaElement>) {
    onChange(event.target.value);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (!event.metaKey && !event.ctrlKey) return;
    if (event.key === "Enter") {
      event.preventDefault();
      onSubmit();
    }
    if (event.key === "'") {
      event.preventDefault();
      onTest();
    }
  }

  return (
    <Input
      aria-label="SQL query"
      disabled={disabled}
      onChange={handleChange}
      onKeyDown={handleKeyDown}
      spellCheck="false"
      value={value}
    />
  );
}

const Input = styled.textarea`
  width: 100%;
  height: 100%;
  resize: vertical;
  padding: ${theme.space.xl};
  border: 0;
  outline: 0;
  color: ${theme.color.text};
  background: ${theme.color.canvas};
  font-family: ${theme.font.family.mono};
  font-size: ${theme.font.size.editor};
  line-height: ${theme.font.lineHeight.code};
`;
