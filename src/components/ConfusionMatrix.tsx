"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";

interface ConfusionMatrixProps {
  classes: string[];
  matrix: number[][];
  onAddClass: () => void;
  onRemoveClass: () => void;
  onLoadExample: () => void;
  onReset: () => void;
  onUpdateLabel: (index: number, value: string) => void;
  onUpdateCell: (i: number, j: number, value: string) => void;
}

export function ConfusionMatrix({
  classes,
  matrix,
  onAddClass,
  onRemoveClass,
  onLoadExample,
  onReset,
  onUpdateLabel,
  onUpdateCell,
}: ConfusionMatrixProps) {
  const n = classes.length;

  // Calculate heatmap intensity based on cell value
  const getHeatmapClass = (value: number, i: number, j: number): string => {
    const isDiagonal = i === j;
    const max = Math.max(...matrix.flat(), 1);
    const intensity = value / max;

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

  return (
    <Card className="bg-card border-border shadow-lg">
      <CardHeader>
        <CardTitle className="text-2xl font-heading font-bold flex items-center gap-2">
          🧮 Confusion Matrix Calculator
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Input confusion matrix → otomatis hitung TP, TN, FP, FN, Accuracy,
          Precision, Recall, F1-Score (Macro &amp; Weighted). Klik tiap angka
          hasil untuk lihat rincian perhitungannya.
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap gap-2">
          <Button onClick={onAddClass} size="sm">
            + Tambah Kelas
          </Button>
          <Button onClick={onRemoveClass} variant="secondary" size="sm">
            - Hapus Kelas
          </Button>
          <Button onClick={onLoadExample} variant="secondary" size="sm">
            Load Contoh (Parah/Sedang/Sehat)
          </Button>
          <Button onClick={onReset} variant="secondary" size="sm">
            Reset ke 0
          </Button>
        </div>

        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[100px]" />
                <TableHead colSpan={n} className="text-center font-semibold">
                  Predicted
                </TableHead>
              </TableRow>
              <TableRow>
                <TableHead className="font-semibold">Actual ↓</TableHead>
                {classes.map((cls, j) => (
                  <TableHead key={j} className="text-center p-2">
                    <Input
                      type="text"
                      value={cls}
                      onChange={(e) => onUpdateLabel(j, e.target.value)}
                      className="w-full text-center font-medium"
                    />
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {matrix.map((row, i) => (
                <TableRow key={i}>
                  <TableCell className="font-semibold text-center">
                    {classes[i]}
                  </TableCell>
                  {row.map((value, j) => (
                    <TableCell
                      key={j}
                      className={cn(
                        "text-center p-2",
                        getHeatmapClass(value, i, j)
                      )}
                    >
                      <Input
                        type="text"
                        value={value}
                        onChange={(e) => onUpdateCell(i, j, e.target.value)}
                        className="w-20 text-center mx-auto font-mono"
                      />
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
