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
  font-size: ${theme.font.size.display};
  font-weight: 600;
  letter-spacing: ${theme.font.tracking.tight};
`;

export const HeadingTwo = styled.h2`
  margin: 0;
  font-size: ${theme.font.size.heading};
  letter-spacing: ${theme.font.tracking.tight};
`;

export const HeadingThree = styled.h3`
  margin: 0;
  font-size: ${theme.font.size.body};
  font-weight: 600;
`;

export const Body = styled.p`
  margin: 0;
  font-size: ${theme.font.size.body};
  line-height: ${theme.font.lineHeight.body};
`;

export const Code = styled.code`
  color: ${theme.color.accent};
  font-family: ${theme.font.family.mono};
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

export const PanelHeader = styled(Inline)`
  justify-content: space-between;
  padding: ${theme.space.md} ${theme.space.lg};
  border-bottom: 1px solid ${theme.color.border};
`;

export const InsetPanel = styled(Stack)`
  padding: ${theme.space.lg};
  border: 1px solid ${theme.color.border};
  border-radius: ${theme.radius.default};
  background: ${theme.color.surfaceRaised};
`;

export const TableHead = styled.thead``;
export const TableBody = styled.tbody``;
export const TableRow = styled.tr``;
export const TableHeader = styled.th``;
export const TableCell = styled.td``;
