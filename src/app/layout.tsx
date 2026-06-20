import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const interHeading = Inter({
  subsets: ["latin"],
  variable: "--font-heading",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Confusion Matrix Calculator",
  description:
    "Input a confusion matrix and automatically compute TP, TN, FP, FN, Accuracy, Precision, Recall, and F1-Score (Macro & Weighted).",
};

import { NuqsAdapter } from "nuqs/adapters/next/app";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={cn(
        "h-full antialiased",
        inter.variable,
        interHeading.variable,
        jetbrainsMono.variable
      )}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <NuqsAdapter>{children}</NuqsAdapter>
      </body>
    </html>
  );
}
