"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";
import { ConfusionMatrix } from "@/components/ConfusionMatrix";
import { ResultsTable } from "@/components/ResultsTable";
import { SummaryCards } from "@/components/SummaryCards";
import { ExportDialog } from "@/components/ExportDialog";
import { computeMetrics } from "@/lib/metrics";

const EXAMPLE_CLASSES = ["Parah", "Sedang", "Sehat"];
const EXAMPLE_MATRIX = [
  [88, 1, 0],
  [0, 14, 4],
  [0, 0, 36],
];

export function Calculator() {
  const [classes, setClasses] = useState<string[]>([...EXAMPLE_CLASSES]);
  const [matrix, setMatrix] = useState<number[][]>(
    EXAMPLE_MATRIX.map((row) => [...row])
  );
  const [openDetails, setOpenDetails] = useState<Record<string, boolean>>({});
  const [exportDialogOpen, setExportDialogOpen] = useState(false);

  const metrics = computeMetrics(classes, matrix);

  const handleAddClass = () => {
    const n = classes.length;
    const newClasses = [...classes, `Kelas${n + 1}`];
    const newMatrix = matrix.map((row) => [...row, 0]);
    newMatrix.push(new Array(n + 1).fill(0));
    setClasses(newClasses);
    setMatrix(newMatrix);
  };

  const handleRemoveClass = () => {
    if (classes.length <= 2) {
      alert("Minimal 2 kelas diperlukan.");
      return;
    }
    const newClasses = classes.slice(0, -1);
    const newMatrix = matrix
      .slice(0, -1)
      .map((row) => row.slice(0, -1));
    setClasses(newClasses);
    setMatrix(newMatrix);
  };

  const handleLoadExample = () => {
    setClasses([...EXAMPLE_CLASSES]);
    setMatrix(EXAMPLE_MATRIX.map((row) => [...row]));
    setOpenDetails({});
  };

  const handleReset = () => {
    const newMatrix = classes.map(() => classes.map(() => 0));
    setMatrix(newMatrix);
  };

  const handleUpdateLabel = (index: number, value: string) => {
    const newClasses = [...classes];
    newClasses[index] = value || `Kelas${index + 1}`;
    setClasses(newClasses);
  };

  const handleUpdateCell = (i: number, j: number, value: string) => {
    const v = parseInt(value, 10);
    const newMatrix = matrix.map((row) => [...row]);
    newMatrix[i][j] = isNaN(v) ? 0 : v;
    setMatrix(newMatrix);
  };

  const handleToggleDetail = (key: string) => {
    setOpenDetails((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl space-y-6">
      <ConfusionMatrix
        classes={classes}
        matrix={matrix}
        onAddClass={handleAddClass}
        onRemoveClass={handleRemoveClass}
        onLoadExample={handleLoadExample}
        onReset={handleReset}
        onUpdateLabel={handleUpdateLabel}
        onUpdateCell={handleUpdateCell}
      />

      <div className="flex justify-end">
        <Button
          onClick={() => setExportDialogOpen(true)}
          variant="outline"
          size="sm"
          className="gap-2"
        >
          <Download className="h-4 w-4" />
          Simpan ke Excel
        </Button>
      </div>

      <ResultsTable
        results={metrics.results}
        total={metrics.total}
        openDetails={openDetails}
        onToggleDetail={handleToggleDetail}
      />

      <SummaryCards
        metrics={metrics}
        openDetails={openDetails}
        onToggleDetail={handleToggleDetail}
      />

      <ExportDialog
        open={exportDialogOpen}
        onOpenChange={setExportDialogOpen}
        classes={classes}
        matrix={matrix}
        metrics={metrics}
      />
    </div>
  );
}
