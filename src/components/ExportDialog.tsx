"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Download } from "lucide-react";
import { exportToExcel } from "@/lib/excel-export";
import { computeMetrics, type SummaryMetrics } from "@/lib/metrics";

interface ExportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  classes: string[];
  matrix: number[][];
  metrics: SummaryMetrics;
}

export function ExportDialog({
  open,
  onOpenChange,
  classes,
  matrix,
  metrics,
}: ExportDialogProps) {
  const [filename, setFilename] = useState("confusion-matrix");

  const handleExport = () => {
    const cleanFilename = filename.trim() || "confusion-matrix";
    exportToExcel({ classes, matrix, metrics }, cleanFilename);
    onOpenChange(false);
    setFilename("confusion-matrix");
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleExport();
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Download className="h-5 w-5" />
            Simpan ke Excel
          </DialogTitle>
          <DialogDescription>
            Masukkan nama file untuk menyimpan hasil confusion matrix ke format
            Excel.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="filename">Nama File</Label>
            <Input
              id="filename"
              value={filename}
              onChange={(e) => setFilename(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="confusion-matrix"
              autoFocus
            />
            <p className="text-xs text-muted-foreground">
              File akan disimpan sebagai: <strong>{filename}.xlsx</strong>
            </p>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Batal
          </Button>
          <Button onClick={handleExport}>Simpan Excel</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
