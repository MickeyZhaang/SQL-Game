import { useState } from "react";
import styled from "styled-components";
import type { QueryResult } from "../../game/types";
import {
  Body,
  Button,
  Eyebrow,
  Inline,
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
      <ResultsHeading>
        <Eyebrow>{result?.submitted ? "SUBMISSION" : "OUTPUT"}</Eyebrow>
        {result?.solved && <ResultStatus>Finding confirmed</ResultStatus>}
      </ResultsHeading>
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
          <Body>
            Showing {showAllRows ? result.values.length : previewLimit} of{" "}
            {result.values.length} rows
          </Body>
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
const ResultsHeading = styled(Inline)`
  justify-content: space-between;
  padding: ${theme.space[14]} ${theme.space[18]};
  border-bottom: 1px solid ${theme.color.border};
`;
const ResultStatus = styled.span`
  color: ${theme.color.accent};
  font-size: ${theme.fontSize.body};
  font-weight: 700;
`;
const EmptyMessage = styled(Body)`
  padding: ${theme.space[20]};
  color: ${theme.color.textDim};
  font-size: ${theme.fontSize.compact};
  font-weight: 400;
  letter-spacing: 0.08em;
`;
const TableScroll = styled.div`
  max-height: 280px;
  overflow: auto;
`;
const ResultExpansion = styled(Inline)`
  justify-content: space-between;
  padding: ${theme.space[9]} ${theme.space[12]};
  color: ${theme.color.textLowContrast};
  border-top: 1px solid ${theme.color.borderTable};
  font-size: ${theme.fontSize.small};
`;
const ResultTableElement = styled(Table)`
  width: 100%;
  font:
    0.8rem ui-monospace,
    monospace;
  text-align: left;
`;
const ResultTableHeader = styled(TableHeader)`
  padding: ${theme.space[11]} ${theme.space[16]};
  color: ${theme.color.textMuted};
  border-bottom: 1px solid ${theme.color.borderTable};
  background: ${theme.color.surfaceTable};
  font-weight: 500;
  white-space: nowrap;
`;
const ResultTableCell = styled(TableCell)`
  padding: ${theme.space[11]} ${theme.space[16]};
  color: ${theme.color.textStrong};
  border-bottom: 1px solid ${theme.color.borderTable};
  white-space: nowrap;
`;
