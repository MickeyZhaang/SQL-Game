import styled from "styled-components";
import type { World } from "../../game/types";
import { Code, Stack, theme, UnorderedList } from "../ui";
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
  gap: ${theme.space[15]};
  padding: ${theme.space[14]} ${theme.space[16]};
  border: 1px solid ${theme.color.borderSubtle};
  background: ${theme.color.surface};
  font-family: ui-monospace, monospace;
`;
const ModelBranch = styled(Stack)`
  gap: ${theme.space[6]};
`;
const ModelHeader = styled.div`
  display: flex;
  justify-content: space-between;
  gap: ${theme.space[12]};
`;
const TableName = styled.strong``;
const RowCount = styled.span`
  color: ${theme.color.textDim};
  font-size: ${theme.fontSize.metadata};
`;
const ColumnList = styled(UnorderedList)`
  margin-left: 14px;
  padding-left: 12px;
  border-left: 1px solid ${theme.color.borderStrong};
`;
const ColumnEntry = styled.li`
  display: flex;
  gap: 4px;
  padding: 2px 0;
  color: ${theme.color.textFaint};
  font-size: ${theme.fontSize.compact};

  &::before {
    color: ${theme.color.treeConnector};
    content: "─";
  }
`;
const ColumnName = styled(Code)`
  padding: 0;
  color: ${theme.color.textMuted};
  background: transparent;
  font-size: inherit;
`;
const Relationship = styled.span`
  color: ${theme.color.accent};
`;
