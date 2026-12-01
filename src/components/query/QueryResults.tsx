import { useState } from "react";
import styled from "styled-components";
import type { QueryResult } from "../../game/types";
import {
  Body,
  Button,
  Eyebrow,
  Inline,
  PanelHeader,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  theme,
} from "../ui";
export function QueryResults({ result }: { result: QueryResult | null }) {
  return (
    <ResultsPanelContainer>
      <PanelHeader>
        <Eyebrow>{result?.submitted ? "SUBMISSION" : "OUTPUT"}</Eyebrow>
        {result?.solved && <ResultStatus>Finding confirmed</ResultStatus>}
      </PanelHeader>
      {result ? (
        <ResultTable result={result} />
      ) : (
        <EmptyMessage>NO OUTPUT YET</EmptyMessage>
      )}
    </ResultsPanelContainer>
  );
}

function ResultTable({ result }: { result: QueryResult }) {
  const [showAllRows, setShowAllRows] = useState(false);
  if (!result.columns.length)
    return (
      <EmptyMessage>Query ran successfully. No rows returned.</EmptyMessage>
    );
  const previewLimit = 6;
  const hasMoreRows = result.values.length > previewLimit;
  const visibleRows = showAllRows
    ? result.values
    : result.values.slice(0, previewLimit);
  return (
    <>
      <TableScroll>
        <ResultTableElement>
          <TableHead>
            <TableRow>
              {result.columns.map((column) => (
                <ResultTableHeader key={column}>{column}</ResultTableHeader>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {visibleRows.map((row, index) => (
              <TableRow key={index}>
                {row.map((value, cellIndex) => (
                  <ResultTableCell key={cellIndex}>
                    {value ?? "NULL"}
                  </ResultTableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </ResultTableElement>
      </TableScroll>
      {hasMoreRows && (
        <ResultExpansion>
          <ExpansionCopy>
            Showing {showAllRows ? result.values.length : previewLimit} of{" "}
            {result.values.length} rows
          </ExpansionCopy>
          <Button onClick={() => setShowAllRows((current) => !current)}>
            {showAllRows ? "Show preview" : "Show all rows"}
          </Button>
        </ResultExpansion>
      )}
    </>
  );
}

const ResultsPanelContainer = styled.section`
  flex: 1;
  min-height: 0;
  overflow: hidden;
  border-top: 1px solid ${theme.color.border};
  background: ${theme.color.surface};
`;
const ResultStatus = styled.span`
  color: ${theme.color.accent};
  font-size: ${theme.font.size.detail};
  font-weight: 700;
`;
const EmptyMessage = styled(Body)`
  padding: ${theme.space.xl};
  color: ${theme.color.textDim};
  font-size: ${theme.font.size.small};
  font-weight: 400;
  letter-spacing: ${theme.font.tracking.caps};
`;
const TableScroll = styled.div`
  max-height: 18rem;
  overflow: auto;
`;
const ResultExpansion = styled(Inline)`
  justify-content: space-between;
  padding: ${theme.space.sm} ${theme.space.md};
  color: ${theme.color.textMuted};
  border-top: 1px solid ${theme.color.border};
  font-size: ${theme.font.size.small};
`;
const ExpansionCopy = styled(Body)`
  font-size: ${theme.font.size.small};
`;
const ResultTableElement = styled(Table)`
  width: 100%;
  font-family: ${theme.font.family.mono};
  font-size: ${theme.font.size.detail};
  text-align: left;
`;
const ResultTableHeader = styled(TableHeader)`
  padding: ${theme.space.md} ${theme.space.lg};
  color: ${theme.color.textSecondary};
  border-bottom: 1px solid ${theme.color.border};
  background: ${theme.color.surfaceRaised};
  font-weight: 500;
  white-space: nowrap;
`;
const ResultTableCell = styled(TableCell)`
  padding: ${theme.space.md} ${theme.space.lg};
  color: ${theme.color.text};
  border-bottom: 1px solid ${theme.color.border};
  white-space: nowrap;
`;
