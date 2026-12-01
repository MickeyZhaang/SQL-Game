import type { TableDefinition } from "../../game/types";
import styled from "styled-components";
import {
  Body,
  Eyebrow,
  HeadingThree,
  Inline,
  theme,
  UnorderedList,
} from "../ui";

type SchemaExplorerProps = {
  tables: TableDefinition[];
};

export function SchemaExplorer({ tables }: SchemaExplorerProps) {
  return (
    <Schema>
      <SchemaHeading>
        <Eyebrow>DATABASE</Eyebrow>
      </SchemaHeading>
      {tables.map((table) => (
        <TableCard key={table.name}>
          <TableName>{table.name}</TableName>
          <RecordCount>{table.rowCount} records</RecordCount>
          <ColumnList>
            {table.columns.map((column) => (
              <ColumnItem key={column}>{column}</ColumnItem>
            ))}
          </ColumnList>
        </TableCard>
      ))}
    </Schema>
  );
}

const Schema = styled.aside`
  padding: ${theme.space.lg} ${theme.space.md};
  border-right: 1px solid ${theme.color.border};
  background: ${theme.color.surface};

  @media (max-width: ${theme.breakpoint.mobile}) {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(8rem, 1fr));
    gap: ${theme.space.sm};
    border-right: 0;
    border-bottom: 1px solid ${theme.color.border};
  }
`;

const SchemaHeading = styled(Inline)`
  justify-content: space-between;

  @media (max-width: ${theme.breakpoint.mobile}) {
    grid-column: 1 / -1;
  }
`;

const TableCard = styled.section`
  margin-top: ${theme.space.md};
  padding: ${theme.space.md} 0;
  border-top: 1px solid ${theme.color.border};

  @media (max-width: ${theme.breakpoint.mobile}) {
    margin: 0;
  }
`;

const TableName = styled(HeadingThree)``;

const RecordCount = styled(Body)`
  margin-top: ${theme.space.xs};
  color: ${theme.color.textMuted};
  font-size: ${theme.font.size.small};
`;

const ColumnList = styled(UnorderedList)`
  margin-top: ${theme.space.md};
`;

const ColumnItem = styled.li`
  padding: ${theme.space.xs} 0;
  color: ${theme.color.textSecondary};
  font-family: ${theme.font.family.mono};
  font-size: ${theme.font.size.small};

  &::before {
    margin-right: ${theme.space.sm};
    color: ${theme.color.accent};
    content: "·";
  }
`;
