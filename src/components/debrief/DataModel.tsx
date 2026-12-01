import styled from "styled-components";
import type { World } from "../../game/types";
import { Code, InsetPanel, Stack, theme, UnorderedList } from "../ui";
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
const ModelTree = styled(InsetPanel)`
  gap: ${theme.space.lg};
  font-family: ${theme.font.family.mono};
`;
const ModelBranch = styled(Stack)`
  gap: ${theme.space.sm};
`;
const ModelHeader = styled.div`
  display: flex;
  justify-content: space-between;
  gap: ${theme.space.md};
`;
const TableName = styled.strong``;
const RowCount = styled.span`
  color: ${theme.color.textDim};
  font-size: ${theme.font.size.label};
`;
const ColumnList = styled(UnorderedList)`
  margin-left: ${theme.space.md};
  padding-left: ${theme.space.md};
  border-left: 1px solid ${theme.color.borderStrong};
`;
const ColumnEntry = styled.li`
  display: flex;
  gap: ${theme.space.xs};
  padding: ${theme.space.xs} 0;
  color: ${theme.color.textMuted};
  font-size: ${theme.font.size.small};

  &::before {
    color: ${theme.color.accentMuted};
    content: "─";
  }
`;
const ColumnName = styled(Code)`
  padding: 0;
  color: ${theme.color.textSecondary};
  background: transparent;
  font-size: inherit;
`;
const Relationship = styled.span`
  color: ${theme.color.accent};
`;
