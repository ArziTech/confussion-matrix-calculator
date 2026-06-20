export interface ClassMetrics {
  name: string;
  TP: number;
  TN: number;
  FP: number;
  FN: number;
  support: number;
  precision: number;
  recall: number;
  f1: number;
  fnParts: string[];
  fpParts: string[];
}

export interface SummaryMetrics {
  results: ClassMetrics[];
  total: number;
  accuracy: number;
  macroPrecision: number;
  macroRecall: number;
  macroF1: number;
  weightedPrecision: number;
  weightedRecall: number;
  weightedF1: number;
}

export function computeMetrics(
  classes: string[],
  matrix: number[][]
): SummaryMetrics {
  const n = classes.length;
  const total = matrix.flat().reduce((a, b) => a + b, 0);
  const results: ClassMetrics[] = [];

  for (let i = 0; i < n; i++) {
    const TP = matrix[i][i];
    let FN = 0;
    let FP = 0;
    const fnParts: string[] = [];
    const fpParts: string[] = [];

    for (let j = 0; j < n; j++) {
      if (j !== i) {
        FN += matrix[i][j];
        fnParts.push(
          `${matrix[i][j]} (actual ${classes[i]} → diprediksi ${classes[j]})`
        );
        FP += matrix[j][i];
        fpParts.push(
          `${matrix[j][i]} (actual ${classes[j]} → diprediksi ${classes[i]})`
        );
      }
    }

    const TN = total - TP - FN - FP;
    const support = TP + FN;
    const precision = TP + FP === 0 ? 0 : TP / (TP + FP);
    const recall = TP + FN === 0 ? 0 : TP / (TP + FN);
    const f1 =
      precision + recall === 0
        ? 0
        : (2 * precision * recall) / (precision + recall);

    results.push({
      name: classes[i],
      TP,
      TN,
      FP,
      FN,
      support,
      precision,
      recall,
      f1,
      fnParts,
      fpParts,
    });
  }

  const accuracy = results.reduce((s, r) => s + r.TP, 0) / total;
  const macroPrecision = results.reduce((s, r) => s + r.precision, 0) / n;
  const macroRecall = results.reduce((s, r) => s + r.recall, 0) / n;
  const macroF1 = results.reduce((s, r) => s + r.f1, 0) / n;

  const weightedPrecision =
    results.reduce((s, r) => s + r.precision * r.support, 0) / total;
  const weightedRecall =
    results.reduce((s, r) => s + r.recall * r.support, 0) / total;
  const weightedF1 =
    results.reduce((s, r) => s + r.f1 * r.support, 0) / total;

  return {
    results,
    total,
    accuracy,
    macroPrecision,
    macroRecall,
    macroF1,
    weightedPrecision,
    weightedRecall,
    weightedF1,
  };
}

export function pct(x: number): string {
  return (x * 100).toFixed(1) + "%";
}

export function pct3(x: number): string {
  return (x * 100).toFixed(1);
}

export function getMetricColor(value: number): string {
  if (value >= 0.9) return "text-green-600 dark:text-green-400 font-bold";
  if (value >= 0.75) return "text-yellow-600 dark:text-yellow-400 font-bold";
  return "text-red-600 dark:text-red-400 font-bold";
}
