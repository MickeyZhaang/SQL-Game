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
  padding: ${theme.editor.padding};
  border: 0;
  outline: 0;
  color: ${theme.editor.text};
  background: ${theme.editor.background};
  font-family: ${theme.editor.fontFamily};
  font-size: ${theme.editor.fontSize};
  line-height: ${theme.editor.lineHeight};
`;
