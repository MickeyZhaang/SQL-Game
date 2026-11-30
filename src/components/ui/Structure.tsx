import styled from "styled-components";
import { theme } from "./theme";

export const Stack = styled.div`
  display: flex;
  flex-direction: column;
`;

export const Inline = styled.div`
  display: flex;
  align-items: center;
`;

export const HeadingOne = styled.h1`
  margin: 0;
  font-size: ${theme.fontSize.headingOne};
  font-weight: 600;
  letter-spacing: -0.055em;
`;

export const HeadingTwo = styled.h2`
  margin: 0;
  font-size: ${theme.fontSize.headingTwo};
  letter-spacing: -0.025em;
`;

export const HeadingThree = styled.h3`
  margin: 0;
  font-size: ${theme.fontSize.headingThree};
  font-weight: 600;
`;

export const Body = styled.p`
  margin: 0;
`;

export const Code = styled.code`
  color: ${theme.color.accent};
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: ${theme.fontSize.code};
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
