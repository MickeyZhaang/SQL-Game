import styled from "styled-components";

type ProgressBarProps = { value: number };

export function ProgressBar({ value }: ProgressBarProps) {
  return (
    <Track>
      <Fill $value={value} />
    </Track>
  );
}

const Track = styled.div`
  width: min(420px, 100%);
  height: 4px;
  margin: 14px auto;
  overflow: hidden;
  background: #2d322b;
`;

const Fill = styled.span<{ $value: number }>`
  display: block;
  width: ${({ $value }) => `${$value}%`};
  height: 100%;
  background: #d6e68e;
  transition: width 0.3s ease;
`;
