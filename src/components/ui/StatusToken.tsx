import styled from "styled-components";
import { theme } from "./theme";

import type { QueryStatus } from "../../game/types";

type StatusTokenProps = {
  status: QueryStatus;
};

const statusLabels: Record<QueryStatus, string> = {
  "in-progress": "In progress",
  success: "Success",
  "try-again": "Try again",
};

export function StatusToken({ status }: StatusTokenProps) {
  return (
    <Token $status={status} role="status">
      <Indicator />
      {statusLabels[status]}
    </Token>
  );
}

const Token = styled.span<{ $status: QueryStatus }>`
  display: inline-flex;
  align-items: center;
  gap: ${theme.space[7]};
  padding: ${theme.space[6]} ${theme.space[9]};
  color: ${({ $status }) =>
    $status === "success"
      ? theme.color.accent
      : $status === "try-again"
        ? theme.color.danger
        : theme.color.statusNeutral};
  border: 1px solid
    ${({ $status }) =>
      $status === "success"
        ? theme.color.accentMuted
        : $status === "try-again"
          ? theme.color.statusDangerBorder
          : theme.color.statusNeutralBorder};
  border-radius: ${theme.radius.pill};
  background: ${({ $status }) =>
    $status === "success"
      ? theme.color.statusSuccessSurface
      : $status === "try-again"
        ? theme.color.statusDangerSurface
        : theme.color.statusNeutralSurface};
  font-size: ${theme.fontSize.compact};
  font-weight: 700;
  letter-spacing: 0.025em;
`;

const Indicator = styled.span`
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: currentColor;
`;
