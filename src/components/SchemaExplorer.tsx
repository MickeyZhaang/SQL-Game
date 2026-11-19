import type { TableDefinition } from "../game/types";
import styled from "styled-components";
import { Eyebrow } from "./ui/Eyebrow";
import { Body, HeadingThree, Inline, UnorderedList } from "./ui/Structure";

type SchemaExplorerProps = {
  completedCount: number;
  objectiveCount: number;
  tables: TableDefinition[];
};

export function SchemaExplorer({
  completedCount,
  objectiveCount,
  tables,
}: SchemaExplorerProps) {
  return (
    <Schema>
      <SchemaHeading>
        <Eyebrow>DATABASE</Eyebrow>
        <DatabaseEngine>SQLite</DatabaseEngine>
      </SchemaHeading>
      <FindingCount>
        <FindingLabel>Findings</FindingLabel>
        <FindingValue>
          {completedCount} / {objectiveCount}
        </FindingValue>
      </FindingCount>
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
  padding: 18px 14px;
  border-right: 1px solid #31372e;
  background: #161916;

  @media (max-width: 720px) {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 8px;
    border-right: 0;
    border-bottom: 1px solid #31372e;
  }
`;

const SchemaHeading = styled(Inline)`
  justify-content: space-between;

  @media (max-width: 720px) {
    grid-column: 1 / -1;
  }
`;

const DatabaseEngine = styled.span`
  color: #9da594;
  font:
    0.72rem ui-monospace,
    monospace;
`;

const FindingCount = styled(Inline)`
  justify-content: space-between;
  padding: 14px 3px 2px;
  color: #9da594;
  font-size: 0.75rem;
`;

const FindingLabel = styled.span``;

const FindingValue = styled.strong`
  color: #d6e68e;
  font-family: ui-monospace, monospace;
`;

const TableCard = styled.section`
  margin-top: 12px;
  padding: 14px 11px;
  border: 1px solid #30352d;
  background: #1b1f1a;

  @media (max-width: 720px) {
    margin: 0;
  }
`;

const TableName = styled(HeadingThree)``;

const RecordCount = styled(Body)`
  margin-top: 3px;
  color: #8f9689;
  font-size: 0.75rem;
`;

const ColumnList = styled(UnorderedList)`
  margin-top: 12px;
`;

const ColumnItem = styled.li`
  padding: 4px 0;
  color: #c2c6bc;
  font:
    0.75rem ui-monospace,
    monospace;

  &::before {
    margin-right: 7px;
    color: #d6e68e;
    content: "·";
  }
`;
