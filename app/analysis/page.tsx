"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  Download,
  FileText,
  Shield,
  Loader2,
  Sparkles,
} from "lucide-react";

import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/Alert";

export default function AnalysisPage() {
  const [analysis, setAnalysis] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("lastAnalysis");
      if (stored) {
        try {
          setAnalysis(JSON.parse(stored));
        } catch (e) {
          console.error("Failed to parse analysis");
        }
      }
      setIsLoading(false);
    }
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-50 dark:bg-zinc-950">
        <Loader2 className="h-8 w-8 animate-spin text-zinc-400" />
      </div>
    );
  }

  if (!analysis) {
    return (
      <div className="min-h-screen flex items-center justify-center flex-col gap-4 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 p-4 text-center">
        <Sparkles className="h-12 w-12 text-zinc-300 mb-2" />
        <h1 className="text-xl font-bold">No Analysis Found</h1>
        <p className="text-muted-foreground max-w-sm">
          You haven't analyzed a document yet. Go to the dashboard to upload and
          analyze your first document.
        </p>
        <Link href="/dashboard">
          <Button>Go to Dashboard</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-zinc-50 dark:bg-zinc-950">
      <header className="border-b dark:border-zinc-800 h-16 flex items-center justify-between px-6 bg-white dark:bg-zinc-900 sticky top-0 z-10 transition-colors">
        <div className="flex items-center gap-4">
          <Link href="/dashboard">
            <Button
              variant="ghost"
              size="icon"
              className="hover:bg-zinc-100 dark:hover:bg-zinc-800"
            >
              <ChevronLeft className="h-5 w-5" />
            </Button>
          </Link>
          <div className="font-bold text-lg text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
            <span className="p-1 bg-emerald-100 dark:bg-emerald-900/30 rounded text-emerald-600 dark:text-emerald-400">
              <Sparkles className="h-4 w-4" />
            </span>
            Analysis Report
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Badge
            variant="outline"
            className="hidden sm:flex dark:border-zinc-700 dark:text-zinc-400"
          >
            {new Date().toLocaleDateString()}
          </Badge>
        </div>
      </header>

      <main className="flex-1 container max-w-4xl py-8 space-y-8 mx-auto px-4">
        {/* Header Section */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50 mb-1">
              {analysis.document_type || "Document"}
            </h2>
            <p className="text-zinc-500 dark:text-zinc-400">
              Comprehensive legal and risk assessment
            </p>
          </div>
          <Badge className="text-sm py-1 px-3 bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900">
            AI Generated
          </Badge>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {/* Summary Section */}
          <Card className="md:col-span-2 border-zinc-200 dark:border-zinc-800 dark:bg-zinc-900">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-zinc-900 dark:text-zinc-100">
                <FileText className="h-5 w-5 text-zinc-500" />
                Executive Summary
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="leading-relaxed text-zinc-700 dark:text-zinc-300 text-lg">
                {analysis.summary}
              </p>
            </CardContent>
          </Card>

          {/* Risks Section */}
          <Card className="border-rose-100 dark:border-rose-900/30 dark:bg-zinc-900">
            <CardHeader className="bg-rose-50/50 dark:bg-rose-950/20 border-b border-rose-100 dark:border-rose-900/30">
              <CardTitle className="flex items-center gap-2 text-rose-700 dark:text-rose-400">
                <AlertTriangle className="h-5 w-5" />
                Risks & Clauses
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 pt-6">
              {analysis.risks?.map((risk: any, i: number) => (
                <div
                  key={i}
                  className="bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/50 p-4 rounded-lg"
                >
                  <p className="font-semibold text-rose-900 dark:text-rose-200 mb-1">
                    {risk.text}
                  </p>
                  <p className="text-sm text-rose-700/80 dark:text-rose-300/70 leading-relaxed">
                    {risk.reason}
                  </p>
                </div>
              ))}
              {(!analysis.risks || analysis.risks.length === 0) && (
                <p className="text-muted-foreground italic">
                  No high risks detected in this document.
                </p>
              )}
            </CardContent>
          </Card>

          {/* Benefits Section */}
          <Card className="border-emerald-100 dark:border-emerald-900/30 dark:bg-zinc-900">
            <CardHeader className="bg-emerald-50/50 dark:bg-emerald-950/20 border-b border-emerald-100 dark:border-emerald-900/30">
              <CardTitle className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400">
                <CheckCircle2 className="h-5 w-5" />
                Key Benefits
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 pt-6">
              {analysis.benefits?.map((benefit: any, i: number) => (
                <div
                  key={i}
                  className="bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/50 p-4 rounded-lg"
                >
                  <p className="font-semibold text-emerald-900 dark:text-emerald-200 mb-1">
                    {benefit.text}
                  </p>
                  <p className="text-sm text-emerald-700/80 dark:text-emerald-300/70 leading-relaxed">
                    {benefit.reason}
                  </p>
                </div>
              ))}
              {(!analysis.benefits || analysis.benefits.length === 0) && (
                <p className="text-muted-foreground italic">
                  No specific benefits highlighted.
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
