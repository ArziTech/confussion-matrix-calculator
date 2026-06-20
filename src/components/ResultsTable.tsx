"use client";

import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { type ClassMetrics, pct, getMetricColor } from "@/lib/metrics";
import { ChevronDown } from "lucide-react";

interface ResultsTableProps {
  results: ClassMetrics[];
  total: number;
  openDetails: Record<string, boolean>;
  onToggleDetail: (key: string) => void;
}

function DetailPanel({
  children,
  open,
}: {
  children: React.ReactNode;
  open: boolean;
}) {
  if (!open) return null;
  return (
    <TableRow>
      <TableCell colSpan={9} className="p-0">
        <div className="p-4 bg-accent/30 border-t border-border text-sm leading-relaxed animate-in fade-in-0 slide-in-from-top-1 duration-200">
          {children}
        </div>
      </TableCell>
    </TableRow>
  );
}

function MetricCell({
  children,
  onClick,
  isOpen,
  className,
}: {
  children: React.ReactNode;
  onClick: () => void;
  isOpen: boolean;
  className?: string;
}) {
  return (
    <TableCell
      className={cn(
        "text-center cursor-pointer hover:bg-accent/50 transition-colors",
        className
      )}
      onClick={onClick}
    >
      <span className="inline-flex items-center gap-1">
        {children}
        <ChevronDown
          className={cn(
            "h-3 w-3 text-muted-foreground transition-transform",
            isOpen && "rotate-180"
          )}
        />
      </span>
    </TableCell>
  );
}

function CalcBlock({ children }: { children: React.ReactNode }) {
  return (
    <div className="mt-2 p-2 bg-muted rounded font-mono text-xs whitespace-pre-line leading-relaxed">
      {children}
    </div>
  );
}

export function ResultsTable({
  results,
  total,
  openDetails,
  onToggleDetail,
}: ResultsTableProps) {
  return (
    <Card className="border-border shadow-lg">
      <CardHeader>
        <CardTitle className="text-2xl font-heading font-bold flex items-center gap-2">
          📊 Detail Per Kelas
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Klik sel TP / TN / FP / FN / Precision / Recall / F1 untuk melihat
          cara perhitungannya.
        </p>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="font-semibold">Kelas</TableHead>
                <TableHead className="text-center font-semibold">TP</TableHead>
                <TableHead className="text-center font-semibold">TN</TableHead>
                <TableHead className="text-center font-semibold">FP</TableHead>
                <TableHead className="text-center font-semibold">FN</TableHead>
                <TableHead className="text-center font-semibold">
                  Support
                </TableHead>
                <TableHead className="text-center font-semibold">
                  Precision
                </TableHead>
                <TableHead className="text-center font-semibold">
                  Recall
                </TableHead>
                <TableHead className="text-center font-semibold">
                  F1-Score
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {results.map((r, idx) => {
                const kTP = `tp_${idx}`;
                const kTN = `tn_${idx}`;
                const kFP = `fp_${idx}`;
                const kFN = `fn_${idx}`;
                const kP = `p_${idx}`;
                const kR = `r_${idx}`;
                const kF1 = `f1_${idx}`;

                return (
                  <React.Fragment key={idx}>
                    <TableRow>
                      <TableCell className="font-semibold">
                        {r.name}
                      </TableCell>
                      <MetricCell
                        onClick={() => onToggleDetail(kTP)}
                        isOpen={!!openDetails[kTP]}
                      >
                        {r.TP}
                      </MetricCell>
                      <MetricCell
                        onClick={() => onToggleDetail(kTN)}
                        isOpen={!!openDetails[kTN]}
                      >
                        {r.TN}
                      </MetricCell>
                      <MetricCell
                        onClick={() => onToggleDetail(kFP)}
                        isOpen={!!openDetails[kFP]}
                      >
                        {r.FP}
                      </MetricCell>
                      <MetricCell
                        onClick={() => onToggleDetail(kFN)}
                        isOpen={!!openDetails[kFN]}
                      >
                        {r.FN}
                      </MetricCell>
                      <TableCell className="text-center">
                        {r.support}
                      </TableCell>
                      <MetricCell
                        onClick={() => onToggleDetail(kP)}
                        isOpen={!!openDetails[kP]}
                        className={getMetricColor(r.precision)}
                      >
                        {pct(r.precision)}
                      </MetricCell>
                      <MetricCell
                        onClick={() => onToggleDetail(kR)}
                        isOpen={!!openDetails[kR]}
                        className={getMetricColor(r.recall)}
                      >
                        {pct(r.recall)}
                      </MetricCell>
                      <MetricCell
                        onClick={() => onToggleDetail(kF1)}
                        isOpen={!!openDetails[kF1]}
                        className={getMetricColor(r.f1)}
                      >
                        {pct(r.f1)}
                      </MetricCell>
                    </TableRow>

                    <DetailPanel open={!!openDetails[kTP]}>
                      <strong>TP ({r.name})</strong> = nilai diagonal, actual ={" "}
                      {r.name} DAN diprediksi = {r.name}.
                      <CalcBlock>TP = {r.TP}</CalcBlock>
                    </DetailPanel>

                    <DetailPanel open={!!openDetails[kTN]}>
                      <strong>TN ({r.name})</strong> = Total sample − TP − FP −
                      FN (semua sample yang bukan {r.name} dan tidak diprediksi{" "}
                      {r.name}).
                      <CalcBlock>
                        TN = {total} − {r.TP} − {r.FP} − {r.FN} = {r.TN}
                      </CalcBlock>
                    </DetailPanel>

                    <DetailPanel open={!!openDetails[kFP]}>
                      <strong>FP ({r.name})</strong> = sample dari kelas lain
                      yang salah diprediksi sebagai {r.name} (kolom {r.name},
                      baris selain {r.name}).
                      <CalcBlock>
                        {r.fpParts.length
                          ? `FP = ${r.fpParts.join(" + ")} = ${r.FP}`
                          : "FP = 0 (tidak ada kesalahan)"}
                      </CalcBlock>
                    </DetailPanel>

                    <DetailPanel open={!!openDetails[kFN]}>
                      <strong>FN ({r.name})</strong> = sample actual {r.name}{" "}
                      yang salah diprediksi sebagai kelas lain (baris {r.name},
                      kolom selain {r.name}).
                      <CalcBlock>
                        {r.fnParts.length
                          ? `FN = ${r.fnParts.join(" + ")} = ${r.FN}`
                          : "FN = 0 (tidak ada kesalahan)"}
                      </CalcBlock>
                    </DetailPanel>

                    <DetailPanel open={!!openDetails[kP]}>
                      <strong>Precision ({r.name})</strong> = TP / (TP + FP) —
                      dari semua yang DIPREDIKSI {r.name}, berapa % yang benar.
                      <CalcBlock>
                        Precision = {r.TP} / ({r.TP} + {r.FP}) = {r.TP} /{" "}
                        {r.TP + r.FP} = {r.precision.toFixed(4)} ={" "}
                        {pct(r.precision)}
                      </CalcBlock>
                    </DetailPanel>

                    <DetailPanel open={!!openDetails[kR]}>
                      <strong>Recall ({r.name})</strong> = TP / (TP + FN) — dari
                      semua yang ACTUAL {r.name}, berapa % yang berhasil ditebak
                      benar.
                      <CalcBlock>
                        Recall = {r.TP} / ({r.TP} + {r.FN}) = {r.TP} /{" "}
                        {r.TP + r.FN} = {r.recall.toFixed(4)} = {pct(r.recall)}
                      </CalcBlock>
                    </DetailPanel>

                    <DetailPanel open={!!openDetails[kF1]}>
                      <strong>F1-Score ({r.name})</strong> = 2 × (Precision ×
                      Recall) / (Precision + Recall) — harmonic mean dari
                      precision &amp; recall.
                      <CalcBlock>
                        {`F1 = 2 × (${r.precision.toFixed(3)} × ${r.recall.toFixed(3)}) / (${r.precision.toFixed(3)} + ${r.recall.toFixed(3)})
   = 2 × ${(r.precision * r.recall).toFixed(4)} / ${(r.precision + r.recall).toFixed(4)}
   = ${(2 * r.precision * r.recall).toFixed(4)} / ${(r.precision + r.recall).toFixed(4)}
   = ${r.f1.toFixed(4)} = ${pct(r.f1)}`}
                      </CalcBlock>
                    </DetailPanel>
                  </React.Fragment>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
