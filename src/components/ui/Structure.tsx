import styled from "styled-components";

export const Stack = styled.div<{ $gap?: string }>`
  display: flex;
  flex-direction: column;
  gap: ${({ $gap = "0" }) => $gap};
`;

export const Inline = styled.div<{ $gap?: string }>`
  display: flex;
  align-items: center;
  gap: ${({ $gap = "0" }) => $gap};
`;

export const HeadingOne = styled.h1`
  margin: 0;
  font-size: clamp(2rem, 4vw, 3.25rem);
  font-weight: 600;
  letter-spacing: -0.055em;
`;

export const HeadingTwo = styled.h2`
  margin: 0;
  font-size: 1.25rem;
  letter-spacing: -0.025em;
`;

export const HeadingThree = styled.h3`
  margin: 0;
  font-size: 1rem;
  font-weight: 600;
`;

export const Body = styled.p`
  margin: 0;
`;

export const Code = styled.code`
  color: #d6e68e;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 0.85em;
`;

export const UnorderedList = styled.ul`
  margin: 0;
  padding: 0;
  list-style: none;
`;

export const DataList = styled.dl`
  margin: 0;
`;

export const DataTerm = styled.dt``;

export const DataValue = styled.dd`
  margin: 0;
`;

export const Table = styled.table`
  border-collapse: collapse;
`;

export const TableHead = styled.thead``;
export const TableBody = styled.tbody``;
export const TableRow = styled.tr``;
export const TableHeader = styled.th``;
export const TableCell = styled.td``;
