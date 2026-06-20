"use client";

import { useState } from "react";
import { useQueryState } from "nuqs";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ConfusionMatrix } from "@/components/ConfusionMatrix";
import { ResultsTable } from "@/components/ResultsTable";
import { SummaryCards } from "@/components/SummaryCards";
import { ExportDialog } from "@/components/ExportDialog";
import { computeMetrics } from "@/lib/metrics";

const EXAMPLE_CLASSES = ["Severe", "Moderate", "Healthy"];
const EXAMPLE_MATRIX = [
  [88, 1, 0],
  [0, 14, 4],
  [0, 0, 36],
];

export function Calculator() {
  const [classes, setClasses] = useQueryState<string[]>("classes", {
    defaultValue: EXAMPLE_CLASSES,
    parse: (v) => {
      try { return JSON.parse(v); } catch { return EXAMPLE_CLASSES; }
    },
    serialize: (v) => JSON.stringify(v),
  });
  const [matrix, setMatrix] = useQueryState<number[][]>("matrix", {
    defaultValue: EXAMPLE_MATRIX,
    parse: (v) => {
      try { return JSON.parse(v); } catch { return EXAMPLE_MATRIX; }
    },
    serialize: (v) => JSON.stringify(v),
  });
  const [openDetails, setOpenDetails] = useState<Record<string, boolean>>({});
  const [exportDialogOpen, setExportDialogOpen] = useState(false);
  const [showMinClassAlert, setShowMinClassAlert] = useState(false);

  const metrics = computeMetrics(classes, matrix);

  const handleAddClass = () => {
    const n = classes.length;
    const newClasses = [...classes, `Class${n + 1}`];
    const newMatrix = matrix.map((row) => [...row, 0]);
    newMatrix.push(new Array(n + 1).fill(0));
    setClasses(newClasses);
    setMatrix(newMatrix);
  };

  const handleRemoveClass = () => {
    if (classes.length <= 2) {
      setShowMinClassAlert(true);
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
    newClasses[index] = value || `Class${index + 1}`;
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
        onExport={() => setExportDialogOpen(true)}
      />

      <ResultsTable
        results={metrics.results}
        total={metrics.total}
        classes={classes}
        matrix={matrix}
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

      <Dialog open={showMinClassAlert} onOpenChange={setShowMinClassAlert}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Cannot Remove Class</DialogTitle>
            <DialogDescription>
              At least 2 classes are required to calculate the confusion matrix.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button onClick={() => setShowMinClassAlert(false)}>OK</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
