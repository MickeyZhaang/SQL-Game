import styled from "styled-components";

export type StatusTokenStatus = "in-progress" | "success" | "try-again";

type StatusTokenProps = {
  status: StatusTokenStatus;
};

const statusLabels: Record<StatusTokenStatus, string> = {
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

const Token = styled.span<{ $status: StatusTokenStatus }>`
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 6px 9px;
  color: ${({ $status }) =>
    $status === "success"
      ? "#d6e68e"
      : $status === "try-again"
        ? "#f3a39b"
        : "#b8beb1"};
  border: 1px solid
    ${({ $status }) =>
      $status === "success"
        ? "#596334"
        : $status === "try-again"
          ? "#64413c"
          : "#41473d"};
  border-radius: 999px;
  background: ${({ $status }) =>
    $status === "success"
      ? "#202619"
      : $status === "try-again"
        ? "#281b19"
        : "#1b1e1a"};
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.025em;
`;

const Indicator = styled.span`
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: currentColor;
`;
