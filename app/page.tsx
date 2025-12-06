"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  FileText,
  Lock,
  Shield,
  Upload,
  Zap,
  History,
  ChevronRight,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";

type AnalysisResult = {
  document_type: string;
};

type HistoryItem = {
  id: string;
  fileName: string;
  date: string;
  analysis: AnalysisResult;
};

export default function LandingPage() {
  const [history, setHistory] = useState<HistoryItem[]>([]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("analysis_history");
      if (stored) {
        try {
          const parsed = JSON.parse(stored);
          setHistory(parsed.slice(0, 3)); // Only show top 3
        } catch (e) {
          console.error(e);
        }
      }
    }
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground transition-colors duration-300">
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-xl">
            <Shield className="h-6 w-6 text-primary" />
            <span>Dastavej-Mitra</span>
          </div>
          <nav className="hidden md:flex gap-6 text-sm font-medium">
            <Link
              href="#features"
              className="hover:text-primary transition-colors"
            >
              Features
            </Link>
            <Link
              href="#how-it-works"
              className="hover:text-primary transition-colors"
            >
              How it Works
            </Link>
          </nav>
          <div className="flex items-center gap-4">
            <Link href="/dashboard">
              <Button size="sm">Dashboard</Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <section className="container py-24 md:py-32 lg:py-40">
          <div className="grid gap-10 lg:grid-cols-2 lg:gap-20 items-center">
            <div className="flex flex-col gap-6">
              <h1 className="text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl lg:text-7xl">
                The Privacy-First <br />
                <span className="text-primary">Document Guardian</span>
              </h1>
              <p className="text-lg text-muted-foreground md:text-xl max-w-[600px]">
                Securely analyze and summarize legal, financial, and medical
                documents with unparalleled privacy and accuracy.
              </p>

              {/* Recent History Section */}
              {history.length > 0 && (
                <div className="mt-4 p-4 bg-muted/40 border border-border rounded-xl max-w-lg animate-in fade-in slide-in-from-bottom-4">
                  <div className="flex items-center gap-2 mb-3 text-sm font-semibold text-muted-foreground uppercase tracking-wide">
                    <History className="h-4 w-4" /> Recent Analyses
                  </div>
                  <div className="space-y-2">
                    {history.map((item) => (
                      <Link key={item.id} href="/dashboard">
                        <div className="flex items-center justify-between p-3 bg-background border border-border rounded-lg shadow-sm hover:shadow-md hover:border-primary/50 transition-all cursor-pointer group">
                          <div className="flex items-center gap-3 overflow-hidden">
                            <div className="h-8 w-8 bg-primary/10 rounded-md flex items-center justify-center text-primary shrink-0">
                              <FileText className="h-4 w-4" />
                            </div>
                            <div className="truncate">
                              <p className="font-medium text-sm truncate">
                                {item.fileName}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {item.date} • {item.analysis.document_type}
                              </p>
                            </div>
                          </div>
                          <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {!history.length && (
                <div className="flex flex-col sm:flex-row gap-4 mt-4">
                  <Link href="/upload">
                    <Button size="lg" className="w-full sm:w-auto gap-2">
                      Analyze Your First Document{" "}
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                  <Link href="#how-it-works">
                    <Button
                      variant="outline"
                      size="lg"
                      className="w-full sm:w-auto"
                    >
                      Learn How it Works
                    </Button>
                  </Link>
                </div>
              )}
            </div>

            {/* Hero Visual */}
            <div className="relative mx-auto w-full max-w-[500px] lg:max-w-none">
              <div className="aspect-square overflow-hidden rounded-xl bg-gradient-to-br from-primary/20 to-secondary/20 p-8 flex items-center justify-center">
                <div className="relative bg-card p-8 rounded-2xl shadow-2xl border w-full max-w-sm">
                  <div className="absolute -top-4 -right-4 bg-primary text-primary-foreground p-3 rounded-xl shadow-lg">
                    <Zap className="h-6 w-6" />
                  </div>
                  <div className="space-y-4">
                    <div className="h-4 w-2/3 bg-muted rounded animate-pulse" />
                    <div className="h-4 w-full bg-muted rounded animate-pulse" />
                    <div className="h-4 w-5/6 bg-muted rounded animate-pulse" />
                    <div className="h-32 w-full bg-muted/50 rounded-lg border-2 border-dashed border-muted flex items-center justify-center">
                      <Lock className="h-8 w-8 text-muted-foreground" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features Grid */}
        <section id="features" className="container py-24 bg-muted/30">
          <div className="flex flex-col items-center text-center gap-4 mb-16">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Built for Trust and Clarity
            </h2>
            <p className="text-lg text-muted-foreground max-w-[800px]">
              We combine advanced AI with strict privacy protocols to give you
              the safest document analysis experience.
            </p>
          </div>
          <div className="grid gap-8 md:grid-cols-3">
            {[
              {
                icon: Lock,
                title: "End-to-End Encryption",
                desc: "Your data is encrypted at rest and in transit. We strictly redact PII before any analysis.",
              },
              {
                icon: Shield,
                title: "Your Data Stays Yours",
                desc: "Strict no-data-retention policy. Once your session ends, documents are wiped.",
              },
              {
                icon: FileText,
                title: "Professional Accuracy",
                desc: "Expert-level summarization for legal, financial, and medical terminology.",
              },
            ].map((f, i) => (
              <Card key={i} className="bg-background">
                <CardContent className="pt-6 flex flex-col items-center text-center gap-4">
                  <div className="p-3 bg-primary/10 rounded-full text-primary">
                    <f.icon className="h-8 w-8" />
                  </div>
                  <h3 className="text-xl font-bold">{f.title}</h3>
                  <p className="text-muted-foreground">{f.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        <section id="how-it-works" className="container py-24">
          <div className="flex flex-col items-center text-center gap-4 mb-16">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              How Dastavej-Mitra Works
            </h2>
            <p className="text-lg text-muted-foreground max-w-[800px]">
              Four simple steps to get clarity on your complex documents.
            </p>
          </div>
          <div className="grid gap-8 md:grid-cols-4">
            {[
              {
                icon: Upload,
                title: "1. Secure Upload",
                desc: "Upload your PDF. We instantly redact sensitive PII locally.",
              },
              {
                icon: Zap,
                title: "2. Intelligent Analysis",
                desc: "Our AI analyzes the redacted content for key insights.",
              },
              {
                icon: FileText,
                title: "3. Concise Summary",
                desc: "Get a clear summary, risk assessment, and benefits list.",
              },
              {
                icon: Lock,
                title: "4. Private Access",
                desc: "Download your report. All data is deleted immediately.",
              },
            ].map((step, index) => (
              <div
                key={index}
                className="flex flex-col items-center text-center gap-4"
              >
                <div className="p-4 bg-muted rounded-2xl">
                  <step.icon className="h-8 w-8 text-primary" />
                </div>
                <h3 className="font-bold">{step.title}</h3>
                <p className="text-sm text-muted-foreground">{step.desc}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t py-12 bg-muted/30">
        <div className="container flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2 font-bold text-lg">
            <Shield className="h-5 w-5 text-primary" />
            <span>Dastavej-Mitra</span>
          </div>
          <div className="text-sm text-muted-foreground">
            © 2024 Dastavej-Mitra. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
