import styled from "styled-components";
import type { World } from "../../game/types";
import { Code, Stack, UnorderedList } from "../ui/Structure";
export function DataModel({
  tables,
  relationships,
}: Pick<World, "tables" | "relationships">) {
  const targets = new Map<string, Map<string, string>>();
  for (const relation of relationships) {
    let columns = targets.get(relation.fromTable);
    if (!columns) {
      columns = new Map();
      targets.set(relation.fromTable, columns);
    }
    columns.set(
      relation.fromColumn,
      relation.toTable + "." + relation.toColumn,
    );
  }
  return (
    <ModelTree>
      {tables.map((table) => (
        <ModelBranch key={table.name}>
          <ModelHeader>
            <TableName>{table.name}</TableName>
            <RowCount>{table.rowCount} rows</RowCount>
          </ModelHeader>
          <ColumnList>
            {table.columns.map((column) => {
              const target = targets.get(table.name)?.get(column);
              return (
                <ColumnEntry key={column}>
                  <ColumnName>{column}</ColumnName>
                  {target && <Relationship> → {target}</Relationship>}
                </ColumnEntry>
              );
            })}
          </ColumnList>
        </ModelBranch>
      ))}
    </ModelTree>
  );
}
const ModelTree = styled(Stack)`
  gap: 15px;
  padding: 14px 16px;
  border: 1px solid #30352d;
  background: #151714;
  font-family: ui-monospace, monospace;
`;
const ModelBranch = styled(Stack)`
  gap: 6px;
`;
const ModelHeader = styled.div`
  display: flex;
  justify-content: space-between;
  gap: 12px;
`;
const TableName = styled.strong``;
const RowCount = styled.span`
  color: #7f8779;
  font-size: 0.7rem;
`;
const ColumnList = styled(UnorderedList)`
  margin-left: 14px;
  padding-left: 12px;
  border-left: 1px solid #3b4138;
`;
const ColumnEntry = styled.li`
  display: flex;
  gap: 4px;
  padding: 2px 0;
  color: #8f9689;
  font-size: 0.72rem;

  &::before {
    color: #596052;
    content: "─";
  }
`;
const ColumnName = styled(Code)`
  padding: 0;
  color: #aeb5a6;
  background: transparent;
  font-size: inherit;
`;
const Relationship = styled.span`
  color: #d6e68e;
`;
