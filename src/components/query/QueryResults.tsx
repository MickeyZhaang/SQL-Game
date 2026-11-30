import { useState } from "react";
import styled from "styled-components";
import type { QueryResult } from "../../game/types";
import { Button } from "../ui/Button";
import { Eyebrow } from "../ui/Eyebrow";
import {
  Body,
  Inline,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../ui/Structure";
export function QueryResults({ result }: { result: QueryResult | null }) {
  return (
    <ResultsPanelContainer>
      <ResultsHeading>
        <Eyebrow>{result?.submitted ? "SUBMISSION" : "TEST OUTPUT"}</Eyebrow>
        {result?.solved && <ResultStatus>Finding confirmed</ResultStatus>}
      </ResultsHeading>
      {result ? (
        <ResultTable result={result} />
      ) : (
        <EmptyMessage>NO OUTPUT</EmptyMessage>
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
  border-top: 1px solid #31372e;
  background: #151714;
`;
const ResultsHeading = styled(Inline)`
  justify-content: space-between;
  padding: 14px 18px;
  border-bottom: 1px solid #31372e;
`;
const ResultStatus = styled.span`
  color: #d6e68e;
  font-size: 0.8rem;
  font-weight: 700;
`;
const EmptyMessage = styled(Body)`
  padding: 20px;
  color: #7f8779;
  font-size: 0.72rem;
  font-weight: 400;
  letter-spacing: 0.08em;
`;
const TableScroll = styled.div`
  max-height: 280px;
  overflow: auto;
`;
const ResultExpansion = styled(Inline)`
  justify-content: space-between;
  padding: 9px 12px;
  color: #969d90;
  border-top: 1px solid #292d27;
  font-size: 0.75rem;
`;
const ResultTableElement = styled(Table)`
  width: 100%;
  font:
    0.8rem ui-monospace,
    monospace;
  text-align: left;
`;
const ResultTableHeader = styled(TableHeader)`
  padding: 11px 16px;
  color: #aeb5a6;
  border-bottom: 1px solid #292d27;
  background: #1b1e1a;
  font-weight: 500;
  white-space: nowrap;
`;
const ResultTableCell = styled(TableCell)`
  padding: 11px 16px;
  color: #d7dbd2;
  border-bottom: 1px solid #292d27;
  white-space: nowrap;
`;
