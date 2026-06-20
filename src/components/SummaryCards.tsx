"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { cn } from "@/lib/utils";
import { type SummaryMetrics, pct, pct3 } from "@/lib/metrics";
import { ChevronDown } from "lucide-react";

interface SummaryCardsProps {
  metrics: SummaryMetrics;
  openDetails: Record<string, boolean>;
  onToggleDetail: (key: string) => void;
}

export function SummaryCards({
  metrics,
  openDetails,
  onToggleDetail,
}: SummaryCardsProps) {
  const n = metrics.results.length;

  const items = [
    {
      key: "acc",
      label: "Accuracy",
      value: metrics.accuracy,
      detail: (
        <>
          <strong>Accuracy</strong> = ΣTP (semua kelas) / Total sample.
          <div className="mt-2 p-2 bg-muted rounded font-mono text-xs whitespace-pre-line">
            Accuracy = ({metrics.results.map((r) => r.TP).join(" + ")}) /{" "}
            {metrics.total}
            {"\n"}         ={" "}
            {metrics.results.reduce((s, r) => s + r.TP, 0)} / {metrics.total}
            {"\n"}         = {metrics.accuracy.toFixed(4)} ={" "}
            {pct(metrics.accuracy)}
          </div>
        </>
      ),
    },
    {
      key: "macroP",
      label: "Macro Precision",
      value: metrics.macroPrecision,
      detail: (
        <>
          <strong>Macro Precision</strong> = rata-rata Precision semua kelas
          (setiap kelas dianggap sama penting).
          <div className="mt-2 p-2 bg-muted rounded font-mono text-xs whitespace-pre-line">
            Macro Precision = (
            {metrics.results.map((r) => pct3(r.precision) + "%").join(" + ")}) /{" "}
            {n}
            {"\n"}                ={" "}
            {metrics.results
              .reduce((s, r) => s + r.precision, 0)
              .toFixed(4)}{" "}
            / {n}
            {"\n"}                = {metrics.macroPrecision.toFixed(4)} ={" "}
            {pct(metrics.macroPrecision)}
          </div>
        </>
      ),
    },
    {
      key: "macroR",
      label: "Macro Recall",
      value: metrics.macroRecall,
      detail: (
        <>
          <strong>Macro Recall</strong> = rata-rata Recall semua kelas.
          <div className="mt-2 p-2 bg-muted rounded font-mono text-xs whitespace-pre-line">
            Macro Recall = (
            {metrics.results.map((r) => pct3(r.recall) + "%").join(" + ")}) / {n}
            {"\n"}             ={" "}
            {metrics.results.reduce((s, r) => s + r.recall, 0).toFixed(4)} / {n}
            {"\n"}             = {metrics.macroRecall.toFixed(4)} ={" "}
            {pct(metrics.macroRecall)}
          </div>
        </>
      ),
    },
    {
      key: "macroF1",
      label: "Macro F1-Score",
      value: metrics.macroF1,
      detail: (
        <>
          <strong>Macro F1</strong> = rata-rata F1-Score semua kelas.
          <div className="mt-2 p-2 bg-muted rounded font-mono text-xs whitespace-pre-line">
            Macro F1 = (
            {metrics.results.map((r) => pct3(r.f1) + "%").join(" + ")}) / {n}
            {"\n"}         ={" "}
            {metrics.results.reduce((s, r) => s + r.f1, 0).toFixed(4)} / {n}
            {"\n"}         = {metrics.macroF1.toFixed(4)} = {pct(metrics.macroF1)}
          </div>
        </>
      ),
    },
    {
      key: "wP",
      label: "Weighted Precision",
      value: metrics.weightedPrecision,
      detail: (
        <>
          <strong>Weighted Precision</strong> = Σ(Precision_kelas ×
          support_kelas) / Total sample. Kelas dengan sample lebih banyak
          berpengaruh lebih besar.
          <div className="mt-2 p-2 bg-muted rounded font-mono text-xs whitespace-pre-line">
            Weighted Precision = (
            {metrics.results
              .map((r) => pct3(r.precision) + "%×" + r.support)
              .join(" + ")}
            ) / {metrics.total}
            {"\n"}                    = (
            {metrics.results
              .map((r) => (r.precision * r.support).toFixed(2))
              .join(" + ")}
            ) / {metrics.total}
            {"\n"}                    ={" "}
            {metrics.results
              .reduce((s, r) => s + r.precision * r.support, 0)
              .toFixed(2)}{" "}
            / {metrics.total}
            {"\n"}                    = {metrics.weightedPrecision.toFixed(4)} ={" "}
            {pct(metrics.weightedPrecision)}
          </div>
        </>
      ),
    },
    {
      key: "wR",
      label: "Weighted Recall",
      value: metrics.weightedRecall,
      detail: (
        <>
          <strong>Weighted Recall</strong> = Σ(Recall_kelas × support_kelas) /
          Total sample. (Catatan: nilainya selalu sama dengan Accuracy secara
          matematis).
          <div className="mt-2 p-2 bg-muted rounded font-mono text-xs whitespace-pre-line">
            Weighted Recall = (
            {metrics.results
              .map((r) => pct3(r.recall) + "%×" + r.support)
              .join(" + ")}
            ) / {metrics.total}
            {"\n"}                 = (
            {metrics.results
              .map((r) => (r.recall * r.support).toFixed(2))
              .join(" + ")}
            ) / {metrics.total}
            {"\n"}                 ={" "}
            {metrics.results
              .reduce((s, r) => s + r.recall * r.support, 0)
              .toFixed(2)}{" "}
            / {metrics.total}
            {"\n"}                 = {metrics.weightedRecall.toFixed(4)} ={" "}
            {pct(metrics.weightedRecall)}
          </div>
        </>
      ),
    },
    {
      key: "wF1",
      label: "Weighted F1-Score",
      value: metrics.weightedF1,
      detail: (
        <>
          <strong>Weighted F1</strong> = Σ(F1_kelas × support_kelas) / Total
          sample.
          <div className="mt-2 p-2 bg-muted rounded font-mono text-xs whitespace-pre-line">
            Weighted F1 = (
            {metrics.results
              .map((r) => pct3(r.f1) + "%×" + r.support)
              .join(" + ")}
            ) / {metrics.total}
            {"\n"}            = (
            {metrics.results
              .map((r) => (r.f1 * r.support).toFixed(2))
              .join(" + ")}
            ) / {metrics.total}
            {"\n"}            ={" "}
            {metrics.results
              .reduce((s, r) => s + r.f1 * r.support, 0)
              .toFixed(2)}{" "}
            / {metrics.total}
            {"\n"}            = {metrics.weightedF1.toFixed(4)} ={" "}
            {pct(metrics.weightedF1)}
          </div>
        </>
      ),
    },
  ];

  return (
    <Card className="border-border shadow-lg">
      <CardHeader>
        <CardTitle className="text-2xl font-heading font-bold flex items-center gap-2">
          🎯 Ringkasan Satu Angka
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Klik tiap kotak untuk melihat rincian perhitungannya.
        </p>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {items.map((it) => {
            const detailKey = `s_${it.key}`;
            const isOpen = !!openDetails[detailKey];

            return (
              <Collapsible
                key={it.key}
                open={isOpen}
                onOpenChange={() => onToggleDetail(detailKey)}
              >
                <CollapsibleTrigger asChild>
                  <Card
                    className={cn(
                      "cursor-pointer hover:bg-accent/50 transition-colors",
                      "bg-gradient-to-br from-primary/10 to-primary/5 border-primary/20"
                    )}
                  >
                    <CardContent className="pt-6 pb-4 text-center">
                      <div className="text-xs text-muted-foreground mb-2 flex items-center justify-center gap-1">
                        {it.label}
                        <ChevronDown
                          className={cn(
                            "h-3 w-3 transition-transform",
                            isOpen && "rotate-180"
                          )}
                        />
                      </div>
                      <div className="text-3xl font-bold text-primary">
                        {pct(it.value)}
                      </div>
                    </CardContent>
                  </Card>
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <div className="mt-2 p-4 bg-accent/30 border border-border rounded-lg text-sm leading-relaxed animate-in fade-in-0 slide-in-from-top-1 duration-200">
                    {it.detail}
                  </div>
                </CollapsibleContent>
              </Collapsible>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
