import * as XLSX from "xlsx";
import { type SummaryMetrics } from "./metrics";

export interface ExportData {
  classes: string[];
  matrix: number[][];
  metrics: SummaryMetrics;
}

export function exportToExcel(data: ExportData, filename: string) {
  const wb = XLSX.utils.book_new();

  // Sheet 1: Confusion Matrix
  const matrixData = buildMatrixSheet(data);
  const ws1 = XLSX.utils.aoa_to_sheet(matrixData);
  XLSX.utils.book_append_sheet(wb, ws1, "Confusion Matrix");

  // Sheet 2: Detail Per Kelas
  const detailData = buildDetailSheet(data);
  const ws2 = XLSX.utils.aoa_to_sheet(detailData);
  XLSX.utils.book_append_sheet(wb, ws2, "Detail Per Kelas");

  // Sheet 3: Ringkasan
  const summaryData = buildSummarySheet(data);
  const ws3 = XLSX.utils.aoa_to_sheet(summaryData);
  XLSX.utils.book_append_sheet(wb, ws3, "Ringkasan");

  // Write and download
  XLSX.writeFile(wb, `${filename}.xlsx`);
}

function buildMatrixSheet(data: ExportData): (string | number)[][] {
  const { classes, matrix } = data;
  const rows: (string | number)[][] = [];

  // Header
  rows.push(["", "Predicted", "", "", ""]);
  rows.push(["Actual ↓", ...classes]);

  // Matrix rows
  matrix.forEach((row, i) => {
    rows.push([classes[i], ...row]);
  });

  return rows;
}

function buildDetailSheet(data: ExportData): (string | number)[][] {
  const { metrics } = data;
  const rows: (string | number)[][] = [];

  // Header
  rows.push([
    "Kelas",
    "TP",
    "TN",
    "FP",
    "FN",
    "Support",
    "Precision",
    "Recall",
    "F1-Score",
  ]);

  // Data rows
  metrics.results.forEach((r) => {
    rows.push([
      r.name,
      r.TP,
      r.TN,
      r.FP,
      r.FN,
      r.support,
      r.precision,
      r.recall,
      r.f1,
    ]);
  });

  return rows;
}

function buildSummarySheet(data: ExportData): (string | number)[][] {
  const { metrics } = data;
  const rows: (string | number)[][] = [];

  rows.push(["Metrik", "Nilai"]);
  rows.push(["Accuracy", metrics.accuracy]);
  rows.push(["Macro Precision", metrics.macroPrecision]);
  rows.push(["Macro Recall", metrics.macroRecall]);
  rows.push(["Macro F1-Score", metrics.macroF1]);
  rows.push(["Weighted Precision", metrics.weightedPrecision]);
  rows.push(["Weighted Recall", metrics.weightedRecall]);
  rows.push(["Weighted F1-Score", metrics.weightedF1]);

  return rows;
}
