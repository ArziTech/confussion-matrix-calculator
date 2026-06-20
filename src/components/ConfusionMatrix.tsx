"use client";

import { useMemo, useState } from "react";
import {
  useReactTable,
  getCoreRowModel,
  flexRender,
  ColumnDef,
  Row,
} from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import {
  Grid3X3,
  Plus,
  Minus,
  FileText,
  RotateCcw,
  Download,
} from "lucide-react";

interface ConfusionMatrixProps {
  classes: string[];
  matrix: number[][];
  onAddClass: () => void;
  onRemoveClass: () => void;
  onLoadExample: () => void;
  onReset: () => void;
  onUpdateLabel: (index: number, value: string) => void;
  onUpdateCell: (i: number, j: number, value: string) => void;
  onExport: () => void;
}

type MatrixRow = {
  id: string;
  actualLabel: string;
  values: number[];
  rowIndex: number;
};

export function ConfusionMatrix({
  classes,
  matrix,
  onAddClass,
  onRemoveClass,
  onLoadExample,
  onReset,
  onUpdateLabel,
  onUpdateCell,
  onExport,
}: ConfusionMatrixProps) {
  const n = classes.length;
  const maxValue = useMemo(() => Math.max(...matrix.flat(), 1), [matrix]);

  const getHeatmapClass = (value: number, isDiagonal: boolean): string => {
    const intensity = value / maxValue;

    if (isDiagonal) {
      if (intensity > 0.7) return "bg-primary/40";
      if (intensity > 0.4) return "bg-primary/30";
      if (intensity > 0.2) return "bg-primary/20";
      return "bg-primary/10";
    } else {
      if (intensity > 0.7) return "bg-muted/80";
      if (intensity > 0.4) return "bg-muted/60";
      if (intensity > 0.2) return "bg-muted/40";
      return "bg-muted/20";
    }
  };

  const data = useMemo<MatrixRow[]>(
    () =>
      matrix.map((row, i) => ({
        id: `row-${i}`,
        actualLabel: classes[i],
        values: row,
        rowIndex: i,
      })),
    [matrix, classes]
  );

  const columns = useMemo<ColumnDef<MatrixRow>[]>(
    () => [
      {
        id: "actual",
        header: () => <span className="font-semibold">Actual ↓</span>,
        cell: ({ row }) => (
          <span className="font-semibold text-center block">
            {row.original.actualLabel}
          </span>
        ),
        size: 120,
      },
      ...classes.map((cls, j) => ({
        id: `predicted_${j}`,
        header: () => (
          <Input
            type="text"
            defaultValue={cls}
            onBlur={(e) => onUpdateLabel(j, e.target.value)}
            className="w-full text-center font-medium h-9"
          />
        ),
        cell: ({ row }: { row: any }) => {
          const value = row.original.values[j];
          const isDiagonal = row.original.rowIndex === j;
          return (
            <div
              className={cn(
                "text-center p-1",
                getHeatmapClass(value, isDiagonal)
              )}
            >
              <Input
                type="text"
                defaultValue={value}
                onBlur={(e) =>
                  onUpdateCell(row.original.rowIndex, j, e.target.value)
                }
                className="w-16 text-center mx-auto font-mono h-9"
              />
            </div>
          );
        },
        size: 100,
      })),
    ],
    [classes, matrix, maxValue, onUpdateLabel, onUpdateCell]
  );

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  return (
    <Card className="bg-card border-border shadow-lg">
      <CardHeader>
        <CardTitle className="text-2xl font-heading font-bold flex items-center gap-2">
          <Grid3X3 className="h-6 w-6" />
          Confusion Matrix Calculator
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Input confusion matrix values to automatically calculate TP, TN, FP,
          FN, Accuracy, Precision, Recall, and F1-Score (Macro & Weighted).
          Click on any result value to see detailed calculations.
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap gap-2">
          <Button onClick={onAddClass} size="sm" className="gap-1">
            <Plus className="h-4 w-4" />
            Add Class
          </Button>
          <Button
            onClick={onRemoveClass}
            variant="secondary"
            size="sm"
            className="gap-1"
          >
            <Minus className="h-4 w-4" />
            Remove Class
          </Button>
          <Button
            onClick={onLoadExample}
            variant="secondary"
            size="sm"
            className="gap-1"
          >
            <FileText className="h-4 w-4" />
            Load Example
          </Button>
          <Button
            onClick={onReset}
            variant="secondary"
            size="sm"
            className="gap-1"
          >
            <RotateCcw className="h-4 w-4" />
            Reset to 0
          </Button>
          <Button
            onClick={onExport}
            variant="outline"
            size="sm"
            className="gap-1"
          >
            <Download className="h-4 w-4" />
            Export to Excel
          </Button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b">
                <th className="w-[100px]"></th>
                <th
                  colSpan={n}
                  className="text-center font-semibold py-2 text-sm"
                >
                  Predicted
                </th>
              </tr>
              {table.getHeaderGroups().map((headerGroup) => (
                <tr key={headerGroup.id} className="border-b">
                  {headerGroup.headers.map((header) => (
                    <th
                      key={header.id}
                      className="p-2 text-sm"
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
                <tr key={row.id} className="border-b">
                  {row.getVisibleCells().map((cell) => (
                    <td key={cell.id} className="p-1">
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext()
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}
