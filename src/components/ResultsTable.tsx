"use client";

import React from "react";


import { useMemo, useState } from "react";
import {
  useReactTable,
  getCoreRowModel,
  getExpandedRowModel,
  flexRender,
  ColumnDef,
  ExpandedState,
} from "@tanstack/react-table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { type ClassMetrics, pct, getMetricColor } from "@/lib/metrics";
import { Table, ChevronRight, ChevronDown } from "lucide-react";

interface ResultsTableProps {
  results: ClassMetrics[];
  total: number;
  classes: string[];
  matrix: number[][];
}

function SubConfusionMatrix({
  classIndex,
  classes,
  matrix,
  result,
  total,
}: {
  classIndex: number;
  classes: string[];
  matrix: number[][];
  result: ClassMetrics & { total: number };
  total: number;
}) {
  const i = classIndex;
  const n = classes.length;

  const getCellType = (row: number, col: number): "tp" | "fn" | "fp" | "tn" => {
    if (row === i && col === i) return "tp";
    if (row === i && col !== i) return "fn";
    if (row !== i && col === i) return "fp";
    return "tn";
  };

  const cellColors: Record<string, string> = {
    tp: "bg-green-500/20 border-green-500 text-green-700 dark:text-green-400",
    fn: "bg-amber-500/20 border-amber-500 text-amber-700 dark:text-amber-400",
    fp: "bg-rose-500/20 border-rose-500 text-rose-700 dark:text-rose-400",
    tn: "bg-muted border-border text-muted-foreground",
  };

  const cellLabels: Record<string, string> = {
    tp: "TP",
    fn: "FN",
    fp: "FP",
    tn: "TN",
  };

  return (
    <div className="space-y-4 p-4 bg-accent/30 rounded-lg">
      <div className="text-sm font-semibold text-muted-foreground">
        Sub-matrix breakdown for{" "}
        <span className="text-foreground">{classes[i]}</span>
      </div>

      {/* Sub-matrix table */}
      <div className="overflow-x-auto">
        <table className="text-sm border-collapse min-w-full">
          <thead>
            <tr>
              <th className="p-2"></th>
              <th
                colSpan={n}
                className="text-center p-2 text-xs text-muted-foreground"
              >
                Predicted
              </th>
            </tr>
            <tr>
              <th className="p-2 text-xs font-medium">Actual ↓</th>
              {classes.map((cls, j) => (
                <th key={j} className="p-2 text-xs font-medium text-center">
                  {cls}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {matrix.map((row, ri) => (
              <tr key={ri}>
                <td className="p-2 text-xs font-medium">{classes[ri]}</td>
                {row.map((val, ci) => {
                  const type = getCellType(ri, ci);
                  return (
                    <td
                      key={ci}
                      className={cn(
                        "p-2 text-center border border-dashed",
                        cellColors[type]
                      )}
                    >
                      <div className="font-mono text-sm font-bold">{val}</div>
                      <div className="text-xs opacity-70">{cellLabels[type]}</div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Formulas */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
        <div>
          <div className="font-semibold mb-1">TP = {result.TP}</div>
          <div className="bg-muted p-2 rounded font-mono">
            diagonal cell ({classes[i]})
          </div>
        </div>
        <div>
          <div className="font-semibold mb-1">TN = {result.TN}</div>
          <div className="bg-muted p-2 rounded font-mono">
            {result.total} - {result.TP} - {result.FP} - {result.FN} ={" "}
            {result.TN}
          </div>
        </div>
        <div>
          <div className="font-semibold mb-1">FP = {result.FP}</div>
          <div className="bg-muted p-2 rounded font-mono">
            {result.fpParts.length
              ? result.fpParts.join(" + ") + " = " + result.FP
              : "0 (no false positives)"}
          </div>
        </div>
        <div>
          <div className="font-semibold mb-1">FN = {result.FN}</div>
          <div className="bg-muted p-2 rounded font-mono">
            {result.fnParts.length
              ? result.fnParts.join(" + ") + " = " + result.FN
              : "0 (no false negatives)"}
          </div>
        </div>
        <div className="md:col-span-2">
          <div className="font-semibold mb-1">
            Precision = {pct(result.precision)}
          </div>
          <div className="bg-muted p-2 rounded font-mono">
            {result.TP} / ({result.TP} + {result.FP}) ={" "}
            {result.precision.toFixed(4)}
          </div>
        </div>
        <div>
          <div className="font-semibold mb-1">
            Recall = {pct(result.recall)}
          </div>
          <div className="bg-muted p-2 rounded font-mono">
            {result.TP} / ({result.TP} + {result.FN}) ={" "}
            {result.recall.toFixed(4)}
          </div>
        </div>
        <div>
          <div className="font-semibold mb-1">F1-Score = {pct(result.f1)}</div>
          <div className="bg-muted p-2 rounded font-mono">
            2 × ({result.precision.toFixed(3)} × {result.recall.toFixed(3)}) / (
            {result.precision.toFixed(3)} + {result.recall.toFixed(3)}) ={" "}
            {result.f1.toFixed(4)}
          </div>
        </div>
      </div>
    </div>
  );
}

export function ResultsTable({
  results,
  total,
  classes,
  matrix,
}: ResultsTableProps) {
  const [expanded, setExpanded] = useState<ExpandedState>({});

  // Add total to each result for use in SubConfusionMatrix
  const dataWithTotal = useMemo(
    () => results.map((r) => ({ ...r, total })),
    [results, total]
  );

  const columns = useMemo<ColumnDef<ClassMetrics & { total: number }>[]>(
    () => [
      {
        id: "expand",
        header: () => null,
        cell: ({ row }) => (
          <button
            onClick={() => row.toggleExpanded()}
            className="p-1 hover:bg-accent rounded transition-colors"
          >
            {row.getIsExpanded() ? (
              <ChevronDown className="h-4 w-4" />
            ) : (
              <ChevronRight className="h-4 w-4" />
            )}
          </button>
        ),
        size: 40,
      },
      {
        accessorKey: "name",
        header: "Class",
        cell: ({ getValue }) => (
          <span className="font-semibold">{getValue() as string}</span>
        ),
      },
      {
        accessorKey: "TP",
        header: "TP",
        cell: ({ getValue }) => (
          <span className="block text-center font-mono">
            {getValue() as number}
          </span>
        ),
      },
      {
        accessorKey: "TN",
        header: "TN",
        cell: ({ getValue }) => (
          <span className="block text-center font-mono">
            {getValue() as number}
          </span>
        ),
      },
      {
        accessorKey: "FP",
        header: "FP",
        cell: ({ getValue }) => (
          <span className="block text-center font-mono">
            {getValue() as number}
          </span>
        ),
      },
      {
        accessorKey: "FN",
        header: "FN",
        cell: ({ getValue }) => (
          <span className="block text-center font-mono">
            {getValue() as number}
          </span>
        ),
      },
      {
        accessorKey: "support",
        header: "Support",
        cell: ({ getValue }) => (
          <span className="block text-center font-mono">
            {getValue() as number}
          </span>
        ),
      },
      {
        accessorKey: "precision",
        header: "Precision",
        cell: ({ row }) => (
          <span
            className={cn(
              "block text-center font-mono",
              getMetricColor(row.original.precision)
            )}
          >
            {pct(row.original.precision)}
          </span>
        ),
      },
      {
        accessorKey: "recall",
        header: "Recall",
        cell: ({ row }) => (
          <span
            className={cn(
              "block text-center font-mono",
              getMetricColor(row.original.recall)
            )}
          >
            {pct(row.original.recall)}
          </span>
        ),
      },
      {
        accessorKey: "f1",
        header: "F1-Score",
        cell: ({ row }) => (
          <span
            className={cn(
              "block text-center font-mono",
              getMetricColor(row.original.f1)
            )}
          >
            {pct(row.original.f1)}
          </span>
        ),
      },
    ],
    []
  );

  const table = useReactTable({
    data: dataWithTotal,
    columns,
    state: { expanded },
    onExpandedChange: setExpanded,
    getCoreRowModel: getCoreRowModel(),
    getExpandedRowModel: getExpandedRowModel(),
  });

  return (
    <Card className="border-border shadow-lg">
      <CardHeader>
        <CardTitle className="text-2xl font-heading font-bold flex items-center gap-2">
          <Table className="h-6 w-6" />
          Per-Class Metrics
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Click on a class row to expand and see detailed sub-matrix breakdown
          with calculations.
        </p>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            <thead>
              {table.getHeaderGroups().map((headerGroup) => (
                <tr key={headerGroup.id} className="border-b">
                  {headerGroup.headers.map((header) => (
                    <th
                      key={header.id}
                      className="p-2 text-center font-semibold"
                      style={{ width: header.getSize() }}
                    >
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                    </th>
                  ))}
                </tr>
              ))}
            </thead>
            <tbody>
              {table.getRowModel().rows.map((row) => (
                <React.Fragment key={row.id}>
                  <tr className="border-b hover:bg-accent/50 cursor-pointer transition-colors" onClick={() => row.toggleExpanded()}>
                    {row.getVisibleCells().map((cell) => (
                      <td key={cell.id} className="p-2">
                        {flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext()
                        )}
                      </td>
                    ))}
                  </tr>
                  {row.getIsExpanded() && (
                    <tr key={`${row.id}-expanded`} className="border-b transition-all duration-300 ease-in-out">
                      <td
                        colSpan={row.getVisibleCells().length}
                        className="p-0"
                      >
                        <div className="animate-in fade-in-0 transition-all duration-300 ease-in-out">
                          <SubConfusionMatrix
                            classIndex={results.findIndex(
                              (r) => r.name === row.original.name
                            )}
                            classes={classes}
                            matrix={matrix}
                            result={row.original}
                            total={total}
                          />
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}
