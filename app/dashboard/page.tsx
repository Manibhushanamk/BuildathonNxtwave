"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  FileText,
  Shield,
  Send,
  Sparkles,
  AlertTriangle,
  CheckCircle2,
  Bot,
  Loader2,
  X,
  Sun,
  Moon,
  Plus,
  History,
  Trash2,
  ChevronRight,
  Calendar,
  LogOut,
  Settings,
  Cpu,
  Stethoscope,
  Scale,
  Coins,
  GraduationCap,
  Download,
} from "lucide-react";

import { Button } from "@/components/ui/Button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import { useTheme } from "@/components/theme-provider";

// --- Types ---

type Trap = {
  clause: string;
  reason: string;
  simplified_meaning?: string;
  risk_level: "Critical" | "High" | "Medium" | "Low";
  type: string;
};

type RiskScore = {
  legal: number;
  financial: number;
  privacy: number;
  reputation: number;
  overall: number;
  label: string;
  conclusion: string;
};

type Consequence = {
  condition: string;
  consequence: string;
  severity: string;
};

type Negotiation = {
  target_clause: string;
  safe_version: string;
  diplomatic_version: string;
  strong_version: string;
};

type AnalysisResult = {
  document_type: string;
  category: string;
  summary: string;
  traps: Trap[];
  risk_score: RiskScore;
  future_consequences: Consequence[];
  negotiation_points: Negotiation[];
  key_takeaways: string[];
};

type LegacyAnalysisResult = {
  document_type: string;
  summary: string;
  risks?: { text: string; reason: string }[];
  benefits?: { text: string; reason: string }[];
  section_1?: { title: string; items: any[] };
  section_2?: { title: string; items: any[] };
};

type HistoryItem = {
  id: string;
  fileName: string;
  date: string;
  model: string;
  analysis: AnalysisResult;
};

type Message = {
  role: "user" | "assistant";
  content: string;
};

type ViewMode = "document" | "analysis" | "chat" | "history";
type AIModel = "gpt-4o" | "gpt-4o-mini" | "gemini-2.0-flash";

export default function DashboardPage() {
  const { theme, setTheme } = useTheme();

  // App State
  const [activeView, setActiveView] = useState<ViewMode>("document");
  const [showSettings, setShowSettings] = useState(false);

  // AI Settings
  const [selectedModel, setSelectedModel] = useState<AIModel>("gpt-4o");
  const [geminiKey, setGeminiKey] = useState("");
  const [openaiKey, setOpenaiKey] = useState("");

  // Document State
  const [fileName, setFileName] = useState("document.pdf");
  const [docViewMode, setDocViewMode] = useState<"redacted" | "original">(
    "redacted"
  );
  const [originalText, setOriginalText] = useState("");
  const [redactedText, setRedactedText] = useState("");

  // Intelligence State
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(
    null
  );

  // History State
  const [history, setHistory] = useState<HistoryItem[]>([]);

  // Chat State
  const [chatInput, setChatInput] = useState("");
  const [chatMessages, setChatMessages] = useState<Message[]>([
    {
      role: "assistant",
      content:
        "Hello! I'm MANI, your Risk Advisor.\n\nI don't sugarcoat things. I expose risks, hidden costs, and unfair clauses.\n\nSelect a topic below or ask me directly.",
    },
  ]);

  const PREDEFINED_QUESTIONS = [
    "Cost & Penalty Doubts",
    "Exit / Termination Doubts",
    "Data Privacy & Sharing Doubts",
    "Refund / Cancellation Doubts",
    "Interest Rate / EMI / Late Fee Doubts",
    "Hidden Clauses / Fine Print Doubts",
    "Liability & Responsibility Doubts",
    "Arbitration / Court Process Doubts",
    "Document Safety & Next Step Doubts",
  ];
  const [isChatting, setIsChatting] = useState(false);
  const chatBottomRef = useRef<HTMLDivElement>(null);

  // --- Helpers ---

  const getCategoryIcon = (category: string) => {
    switch (category?.toLowerCase()) {
      case "medical":
        return Stethoscope;
      case "legal":
        return Scale;
      case "financial":
        return Coins;
      case "education":
        return GraduationCap;
      default:
        return Sparkles;
    }
  };

  const normalizeAnalysis = (data: any): AnalysisResult => {
    // If it's already the new format, return it
    if (data.traps && data.risk_score) {
      return data as AnalysisResult;
    }

    // Migration from old format (Legacy to New)
    const legacy = data as LegacyAnalysisResult;
    const oldRisks = legacy.section_1?.items || legacy.risks || [];

    // Create dummy traps from old risks
    const convertedTraps: Trap[] = oldRisks.map((r: any) => ({
      clause: "General Clause",
      reason: r.reason || r.text,
      simplified_meaning: r.reason || r.text,
      risk_level: "Medium",
      type: "Legacy Risk",
    }));

    return {
      document_type: legacy.document_type || "Unknown Document",
      category: "General",
      summary: legacy.summary || "No summary available.",
      traps: convertedTraps,
      risk_score: {
        legal: 50,
        financial: 50,
        privacy: 50,
        reputation: 50,
        overall: 50,
        label: "Yellow (Check Manual)",
        conclusion: "Review Carefully",
      },
      future_consequences: [],
      negotiation_points: [],
      key_takeaways: ["Standard agreement terms", "Review carefully"],
    };
  };

  // --- Initialization ---

  useEffect(() => {
    if (typeof window !== "undefined") {
      // 1. Load Session
      setOriginalText(localStorage.getItem("originalText") || "");
      setRedactedText(localStorage.getItem("redactedText") || "");
      setFileName(localStorage.getItem("fileName") || "document.pdf");

      // 2. Load Settings
      setGeminiKey(localStorage.getItem("gemini_api_key") || "");
      setOpenaiKey(localStorage.getItem("openai_api_key") || "");
      const savedModel = localStorage.getItem("selected_model");
      if (
        savedModel === "gemini-2.0-flash" ||
        savedModel === "gpt-4o" ||
        savedModel === "gpt-4o-mini"
      ) {
        setSelectedModel(savedModel as AIModel);
      }

      const cachedAnalysis = localStorage.getItem("lastAnalysis");
      if (cachedAnalysis) {
        try {
          const parsed = JSON.parse(cachedAnalysis);
          setAnalysisResult(normalizeAnalysis(parsed));
        } catch (e) {
          console.error(e);
        }
      }

      // 3. Load History
      const storedHistory = localStorage.getItem("analysis_history");
      if (storedHistory) {
        try {
          const parsedHistory = JSON.parse(storedHistory);
          // Normalize history items too
          const normalizedHistory = parsedHistory.map((h: any) => ({
            ...h,
            analysis: normalizeAnalysis(h.analysis),
          }));
          setHistory(normalizedHistory);
        } catch (e) {
          console.error(e);
        }
      }
    }
  }, []);

  useEffect(() => {
    if (activeView === "chat" && chatBottomRef.current) {
      chatBottomRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [chatMessages, activeView]);

  // --- handlers ---

  const saveSettings = () => {
    localStorage.setItem("gemini_api_key", geminiKey);
    localStorage.setItem("openai_api_key", openaiKey);
    localStorage.setItem("selected_model", selectedModel);
    setShowSettings(false);
  };

  const addToHistory = (result: AnalysisResult) => {
    const newItem: HistoryItem = {
      id: Date.now().toString(),
      fileName: fileName,
      date: new Date().toLocaleDateString(),
      model: selectedModel,
      analysis: result,
    };

    const updatedHistory = [newItem, ...history];
    setHistory(updatedHistory);
    localStorage.setItem("analysis_history", JSON.stringify(updatedHistory));
  };

  const deleteHistoryItem = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = history.filter((h) => h.id !== id);
    setHistory(updated);
    localStorage.setItem("analysis_history", JSON.stringify(updated));
  };

  const loadHistoryItem = (item: HistoryItem) => {
    setAnalysisResult(item.analysis);
    setFileName(item.fileName + " (Archived)");
    setActiveView("analysis");
  };

  const runAnalysis = async () => {
    if (selectedModel === "gemini-2.0-flash" && !geminiKey)
      return setShowSettings(true);
    if (
      (selectedModel === "gpt-4o" || selectedModel === "gpt-4o-mini") &&
      !openaiKey
    )
      return setShowSettings(true);

    if (!redactedText) return;

    setIsAnalyzing(true);
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-gemini-key": geminiKey,
          "x-openai-key": openaiKey,
        },
        body: JSON.stringify({ redactedText, model: selectedModel }),
      });

      const rawData = await res.json();

      if (!res.ok) {
        throw new Error(rawData.error || "Analysis failed");
      }

      const data = normalizeAnalysis(rawData);

      setAnalysisResult(data);
      localStorage.setItem("lastAnalysis", JSON.stringify(data));
      addToHistory(data);
      setActiveView("analysis");
    } catch (error) {
      console.error(error);
      const msg = error instanceof Error ? error.message : "Analysis failed";
      alert(`Error: ${msg}`);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const sendChatMessage = async () => {
    if (!chatInput.trim() || isChatting) return;
    if (selectedModel === "gemini-2.0-flash" && !geminiKey)
      return setShowSettings(true);
    if (
      (selectedModel === "gpt-4o" || selectedModel === "gpt-4o-mini") &&
      !openaiKey
    )
      return setShowSettings(true);

    const userMsg = chatInput;
    setChatInput("");
    setChatMessages((prev) => [...prev, { role: "user", content: userMsg }]);
    setIsChatting(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-gemini-key": geminiKey,
          "x-openai-key": openaiKey,
        },
        body: JSON.stringify({
          question: userMsg,
          redactedText,
          analysisJson: analysisResult,
          model: selectedModel,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Chat failed");
      }

      setChatMessages((prev) => [
        ...prev,
        { role: "assistant", content: data.answer },
      ]);
    } catch (error) {
      const msg =
        error instanceof Error ? error.message : "Error processing request";
      setChatMessages((prev) => [
        ...prev,
        { role: "assistant", content: `Error: ${msg}` },
      ]);
    } finally {
      setIsChatting(false);
    }
  };

  const downloadPDF = async () => {
    if (!analysisResult) return;
    setIsDownloading(true);

    try {
      const response = await fetch("/api/summary-pdf", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(analysisResult),
      });

      if (!response.ok) throw new Error("Failed to generate PDF");

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `Analysis_${fileName.replace(".pdf", "")}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error(error);
      alert("Failed to download PDF");
    } finally {
      setIsDownloading(false);
    }
  };

  // --- Components ---

  const SidebarItem = ({
    view,
    icon: Icon,
    label,
    onClick,
  }: {
    view?: ViewMode;
    icon: any;
    label: string;
    onClick?: () => void;
  }) => {
    const isActive = view && activeView === view;
    return (
      <button
        onClick={onClick || (() => view && setActiveView(view))}
        className={`
          w-full p-3 flex flex-col items-center gap-1 rounded-xl transition-all
          ${
            isActive
              ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400 font-semibold shadow-sm"
              : "text-zinc-500 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
          }
        `}
      >
        <Icon
          className={`h-6 w-6 ${
            isActive ? "scale-110" : "scale-100"
          } transition-transform`}
        />
        <span className="text-[10px] uppercase tracking-wide">{label}</span>
      </button>
    );
  };

  return (
    <div className="min-h-screen flex bg-zinc-50 dark:bg-zinc-950 transition-colors duration-300">
      {/* 1. Sidebar */}
      <aside className="w-20 border-r bg-white dark:bg-zinc-900 dark:border-zinc-800 flex flex-col items-center py-6 gap-6 fixed h-full z-30 shadow-sm">
        <Link href="/">
          <div className="h-10 w-10 bg-emerald-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-emerald-500/30 hover:scale-105 transition-transform">
            <Shield className="h-6 w-6" />
          </div>
        </Link>

        {/* Primary Actions */}
        <nav className="flex-1 w-full px-2 space-y-3 flex flex-col items-center">
          <Link href="/upload" className="w-full">
            <div className="w-full p-3 flex flex-col items-center gap-1 rounded-xl text-zinc-500 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800 transition-all cursor-pointer group">
              <div className="bg-zinc-100 dark:bg-zinc-800 p-2 rounded-full group-hover:bg-emerald-100 dark:group-hover:bg-emerald-900/50 transition-colors">
                <Plus className="h-5 w-5 group-hover:text-emerald-600" />
              </div>
              <span className="text-[10px] font-medium uppercase tracking-wide">
                New
              </span>
            </div>
          </Link>

          <div className="w-8 h-[1px] bg-zinc-200 dark:bg-zinc-800 my-2" />

          <SidebarItem view="document" icon={FileText} label="Doc" />
          <SidebarItem view="analysis" icon={Sparkles} label="Analysis" />
          <SidebarItem view="chat" icon={Bot} label="Chat" />

          <div className="w-8 h-[1px] bg-zinc-200 dark:bg-zinc-800 my-2" />

          <SidebarItem view="history" icon={History} label="History" />
        </nav>

        {/* Bottom Actions */}
        <div className="space-y-4 px-2 w-full flex flex-col items-center pb-2">
          <button
            onClick={() => setShowSettings(true)}
            className={`p-3 rounded-xl transition-all ${
              (selectedModel.startsWith("gpt") && openaiKey) ||
              (selectedModel.includes("gemini") && geminiKey)
                ? "text-zinc-500 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
                : "text-amber-500 bg-amber-50 dark:bg-amber-900/20 animate-pulse"
            }`}
            title="Model & Key Settings"
          >
            <Settings className="h-5 w-5" />
          </button>

          <Link href="/">
            <button
              className="p-3 text-zinc-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-xl transition-all"
              title="Exit"
            >
              <LogOut className="h-5 w-5" />
            </button>
          </Link>
        </div>
      </aside>

      {/* 2. Main Content */}
      <div className="flex-1 ml-20 flex flex-col h-screen overflow-hidden">
        {/* Header */}
        <header className="h-16 border-b bg-white dark:bg-zinc-900 dark:border-zinc-800 flex items-center justify-between px-8 flex-shrink-0 transition-colors z-20">
          <div className="flex items-center gap-3 overflow-hidden">
            <h1 className="text-xl font-bold text-zinc-800 dark:text-zinc-100 capitalize whitespace-nowrap">
              {activeView === "document" ? "Document Viewer" : activeView}
            </h1>
            <div className="h-5 w-[1px] bg-zinc-200 dark:bg-zinc-700 mx-1" />
            <span className="text-sm text-zinc-500 dark:text-zinc-400 flex items-center gap-2 truncate">
              <FileText className="h-4 w-4 shrink-0" /> {fileName}
            </span>
          </div>
          <div className="flex items-center gap-4">
            {/* Model Badge */}
            <div className="hidden md:flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-100 dark:bg-zinc-800 text-xs font-medium text-zinc-600 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-700">
              <Cpu className="h-3 w-3" />
              <span className="capitalize">
                {selectedModel.replace("-", " ")}
              </span>
            </div>

            <Button
              variant="ghost"
              size="icon"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              className="text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 transition-colors"
            >
              <Sun className="h-5 w-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
              <Moon className="absolute h-5 w-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
            </Button>

            <div className="h-6 w-[1px] bg-zinc-200 dark:bg-zinc-700" />

            <Badge
              variant="outline"
              className="dark:text-zinc-400 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 gap-1 pr-3"
            >
              <Shield className="h-3 w-3 text-emerald-500" /> Privacy-First Mode
            </Badge>
          </div>
        </header>

        {/* View Layouts */}
        <main className="flex-1 overflow-hidden relative">
          {/* --- DOC VIEW --- */}
          {activeView === "document" && (
            <div className="h-full flex flex-col p-4 md:p-6 animate-in fade-in zoom-in-95 duration-200">
              <Card className="flex-1 overflow-hidden flex flex-col shadow-sm border-zinc-200 dark:border-zinc-800 dark:bg-zinc-900 transition-all">
                <div className="border-b px-4 py-2 bg-zinc-50 dark:bg-zinc-950/50 flex justify-between items-center shrink-0">
                  <div className="flex gap-1 bg-zinc-200/50 dark:bg-zinc-800/50 p-1 rounded-lg">
                    <button
                      onClick={() => setDocViewMode("redacted")}
                      className={`text-xs px-3 py-1.5 rounded-md font-medium transition-all ${
                        docViewMode === "redacted"
                          ? "bg-white dark:bg-zinc-700 shadow-sm text-zinc-900 dark:text-zinc-100"
                          : "text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200"
                      }`}
                    >
                      Redacted
                    </button>
                    <button
                      onClick={() => setDocViewMode("original")}
                      className={`text-xs px-3 py-1.5 rounded-md font-medium transition-all ${
                        docViewMode === "original"
                          ? "bg-white dark:bg-zinc-700 shadow-sm text-zinc-900 dark:text-zinc-100"
                          : "text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200"
                      }`}
                    >
                      Original
                    </button>
                  </div>
                  <span className="text-xs text-zinc-400 font-mono">
                    {docViewMode === "redacted"
                      ? "PII Hidden (Safe)"
                      : "Original (Unsafe)"}
                  </span>
                </div>
                <div className="flex-1 overflow-y-auto p-8 lg:p-12 w-full bg-white dark:bg-zinc-950">
                  <div className="max-w-4xl mx-auto prose dark:prose-invert font-serif text-lg leading-loose text-zinc-800 dark:text-zinc-300">
                    <div className="whitespace-pre-wrap">
                      {docViewMode === "redacted" ? redactedText : originalText}
                    </div>
                    {!redactedText && (
                      <div className="flex flex-col items-center justify-center py-20 text-zinc-400 gap-4">
                        <FileText className="h-16 w-16 opacity-20" />
                        <p>No document loaded.</p>
                        <Link href="/upload">
                          <Button variant="outline">Upload PDF</Button>
                        </Link>
                      </div>
                    )}
                  </div>
                </div>
              </Card>
            </div>
          )}

          {/* --- ANALYSIS VIEW --- */}
          {activeView === "analysis" && (
            <div className="h-full overflow-y-auto p-6 animate-in slide-in-from-bottom-2 duration-300 bg-zinc-50/50 dark:bg-black/20">
              <div className="max-w-4xl mx-auto space-y-6 pb-12">
                {!analysisResult ? (
                  <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-6 text-center">
                    <div className="h-24 w-24 bg-emerald-100 dark:bg-emerald-900/20 rounded-full flex items-center justify-center shadow-inner">
                      <Sparkles className="h-12 w-12 text-emerald-600" />
                    </div>
                    <div className="space-y-2 max-w-md">
                      <h2 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">
                        Deep Analysis
                      </h2>
                      <p className="text-zinc-500 dark:text-zinc-400">
                        Our AI will scan your redacted document for legal risks,
                        key clauses, and summaries.
                      </p>
                    </div>
                    <Button
                      size="lg"
                      onClick={runAnalysis}
                      disabled={isAnalyzing}
                      className="h-12 px-8 text-base shadow-lg shadow-emerald-500/20"
                    >
                      {isAnalyzing ? (
                        <>
                          <Loader2 className="animate-spin mr-2" /> Analyzing...
                        </>
                      ) : (
                        "Start Intelligence Scan"
                      )}
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-8">
                    {/* Header: Score & Label */}
                    <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 shadow-sm">
                      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                        <div>
                          <Badge className="mb-2 bg-zinc-100 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200 border-zinc-200 dark:border-zinc-700">
                            {analysisResult.category} |{" "}
                            {analysisResult.document_type}
                          </Badge>
                          <h2 className="text-3xl font-extrabold text-zinc-900 dark:text-white tracking-tight">
                            {analysisResult.risk_score.conclusion}
                          </h2>
                          <p className="text-zinc-500 mt-1">
                            {analysisResult.summary}
                          </p>
                        </div>
                        <div className="flex flex-col items-center">
                          <div
                            className={`text-4xl font-black ${
                              analysisResult.risk_score.overall > 75
                                ? "text-rose-600"
                                : analysisResult.risk_score.overall > 40
                                ? "text-orange-500"
                                : "text-emerald-500"
                            }`}
                          >
                            {analysisResult.risk_score.overall}/100
                          </div>
                          <span className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                            Risk Score
                          </span>
                        </div>
                      </div>

                      {/* Contextual Scores */}
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8 pt-6 border-t dark:border-zinc-800">
                        {Object.entries(analysisResult.risk_score)
                          .filter(
                            ([k]) =>
                              !["overall", "label", "conclusion"].includes(k)
                          )
                          .map(([key, val]) => (
                            <div key={key} className="space-y-2">
                              <div className="flex justify-between text-xs font-semibold uppercase text-zinc-500">
                                <span>{key}</span>
                                <span>{val as number}%</span>
                              </div>
                              <div className="h-2 w-full bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                                <div
                                  className="h-full bg-zinc-400 dark:bg-zinc-600"
                                  style={{ width: `${val}%` }}
                                />
                              </div>
                            </div>
                          ))}
                      </div>
                    </div>

                    {/* EXECUTIVE SUMMARY (Added per user request) */}
                    <Card className="border-none shadow-md overflow-hidden bg-white dark:bg-zinc-900">
                      <div className="h-1 bg-gradient-to-r from-emerald-400 to-blue-500" />
                      <CardHeader className="pb-2">
                        <CardTitle className="text-xl flex items-center gap-2">
                          <FileText className="h-5 w-5 text-emerald-600" />
                          Executive Summary
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-lg leading-relaxed text-zinc-700 dark:text-zinc-300">
                          {analysisResult.summary}
                        </p>
                      </CardContent>
                    </Card>

                    {/* KEY TAKEAWAYS (Simple Points) */}
                    <Card className="border-none shadow-sm bg-emerald-50/50 dark:bg-emerald-900/10">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-lg flex items-center gap-2 text-emerald-800 dark:text-emerald-400">
                          <CheckCircle2 className="h-5 w-5" />
                          Quick Understanding
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <ul className="space-y-2">
                          {(analysisResult.key_takeaways || []).map(
                            (point, i) => (
                              <li key={i} className="flex gap-2 items-start">
                                <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 mt-2 shrink-0" />
                                <span className="text-zinc-700 dark:text-zinc-300">
                                  {point}
                                </span>
                              </li>
                            )
                          )}
                        </ul>
                      </CardContent>
                    </Card>

                    {/* TRAPS SECTION */}
                    <div>
                      <h3 className="flex items-center gap-2 text-xl font-bold mb-4 text-zinc-900 dark:text-zinc-100">
                        <AlertTriangle className="text-rose-600" />
                        Trap Detection
                        <Badge
                          variant="destructive"
                          className="ml-2 rounded-full px-2"
                        >
                          {analysisResult.traps.length} Found
                        </Badge>
                      </h3>
                      <div className="grid gap-4">
                        {analysisResult.traps.map((trap, i) => (
                          <Card
                            key={i}
                            className="border-l-4 border-l-rose-500 shadow-sm hover:shadow-md transition-shadow dark:bg-zinc-900"
                          >
                            <CardHeader className="pb-2">
                              <div className="flex justify-between items-start">
                                <Badge
                                  variant="outline"
                                  className="border-rose-200 text-rose-700 bg-rose-50 dark:bg-rose-950/20 dark:text-rose-400"
                                >
                                  {trap.type}
                                </Badge>
                                <Badge
                                  className={
                                    trap.risk_level === "Critical"
                                      ? "bg-rose-600"
                                      : trap.risk_level === "High"
                                      ? "bg-orange-500"
                                      : "bg-yellow-500"
                                  }
                                >
                                  {trap.risk_level} Risk
                                </Badge>
                              </div>
                              <CardTitle className="text-base font-serif italic text-zinc-600 dark:text-zinc-400 mt-2">
                                "{trap.clause}"
                              </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3">
                              <p className="font-semibold text-zinc-900 dark:text-zinc-200">
                                {trap.reason}
                              </p>
                              {trap.simplified_meaning && (
                                <div className="bg-zinc-100 dark:bg-zinc-800 p-3 rounded-lg text-sm text-zinc-600 dark:text-zinc-400 italic border border-zinc-200 dark:border-zinc-700">
                                  <span className="font-bold not-italic text-indigo-600 dark:text-indigo-400 mr-1">
                                    Ideally:
                                  </span>
                                  {trap.simplified_meaning}
                                </div>
                              )}
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    </div>

                    {/* FUTURE CONSEQUENCES */}
                    <div className="grid md:grid-cols-2 gap-8">
                      <div>
                        <h3 className="flex items-center gap-2 text-lg font-bold mb-4">
                          <History className="text-purple-600" /> Future
                          Simulation
                        </h3>
                        <div className="space-y-3">
                          {analysisResult.future_consequences.map((fut, i) => (
                            <div
                              key={i}
                              className="bg-zinc-100 dark:bg-zinc-800/50 p-4 rounded-xl border-l-4 border-purple-500"
                            >
                              <div className="text-xs font-bold text-purple-600 uppercase mb-1">
                                IF {fut.condition}
                              </div>
                              <div className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
                                THEN {fut.consequence}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* NEGOTIATION */}
                      <div>
                        <h3 className="flex items-center gap-2 text-lg font-bold mb-4">
                          <Scale className="text-emerald-600" /> Negotiation
                          Strategy
                        </h3>
                        <div className="space-y-4">
                          {analysisResult.negotiation_points.map((neg, i) => (
                            <div
                              key={i}
                              className="bg-white dark:bg-zinc-900 p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-sm"
                            >
                              <p
                                className="text-xs text-zinc-500 mb-2 truncate"
                                title={neg.target_clause}
                              >
                                Target: {neg.target_clause}
                              </p>
                              <div className="space-y-2">
                                <div className="p-2 bg-emerald-50 dark:bg-emerald-900/10 rounded border border-emerald-100 dark:border-emerald-900/20">
                                  <span className="text-[10px] font-bold text-emerald-700 uppercase">
                                    Safe Rewrite
                                  </span>
                                  <p className="text-xs text-zinc-700 dark:text-zinc-300">
                                    {neg.safe_version}
                                  </p>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* --- CHAT VIEW --- */}
          {activeView === "chat" && (
            <div className="h-full flex flex-col items-center animate-in slide-in-from-right-4 duration-300 bg-zinc-50/30 dark:bg-black/20">
              <div className="flex-1 w-full max-w-3xl overflow-y-auto p-6 space-y-6">
                {chatMessages.map((msg, i) => (
                  <div
                    key={i}
                    className={`flex gap-4 ${
                      msg.role === "user" ? "justify-end" : ""
                    }`}
                  >
                    {msg.role === "assistant" && (
                      <div className="h-8 w-8 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-sm mt-1 text-xs">
                        MANI
                      </div>
                    )}
                    <div
                      className={`px-5 py-3.5 rounded-2xl max-w-[85%] text-[15px] leading-relaxed shadow-sm whitespace-pre-wrap ${
                        msg.role === "user"
                          ? "bg-zinc-900 text-white dark:bg-white dark:text-black rounded-tr-none"
                          : "bg-white text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200 rounded-tl-none border border-zinc-100 dark:border-zinc-700 font-mono text-sm"
                      }`}
                    >
                      {msg.content}
                    </div>
                  </div>
                ))}

                {/* Predefined Questions Chips */}
                {chatMessages.length === 1 && !isChatting && (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 mt-4">
                    {PREDEFINED_QUESTIONS.map((q, i) => (
                      <button
                        key={i}
                        onClick={() => setChatInput(q)}
                        className="text-left text-xs bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-3 rounded-lg hover:border-emerald-500 hover:text-emerald-600 dark:hover:text-emerald-400 transition-all flex items-center justify-between group"
                      >
                        {q}
                        <ChevronRight className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                      </button>
                    ))}
                  </div>
                )}

                {isChatting && (
                  <div className="flex gap-4">
                    <div className="h-8 w-8 rounded-full bg-emerald-600/10 flex items-center justify-center shrink-0">
                      <Loader2 className="h-4 w-4 animate-spin text-emerald-600" />
                    </div>
                    <div className="text-zinc-400 text-sm py-2 italic">
                      Mani is analyzing context...
                    </div>
                  </div>
                )}
                <div ref={chatBottomRef} />
              </div>
              <div className="w-full max-w-3xl p-4 pb-8">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    sendChatMessage();
                  }}
                  className="relative group"
                >
                  <Input
                    className="pl-6 pr-14 py-7 rounded-full shadow-xl shadow-zinc-200/50 dark:shadow-black/50 border-zinc-200 dark:border-zinc-800 dark:bg-zinc-900 text-base transition-all focus:ring-emerald-500/20"
                    placeholder={`Ask questions (${selectedModel})...`}
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    disabled={isChatting}
                  />
                  <Button
                    type="submit"
                    size="icon"
                    className="absolute right-2 top-2 rounded-full h-10 w-10 bg-emerald-600 hover:bg-emerald-700 transition-all"
                    disabled={!chatInput || isChatting}
                  >
                    <Send className="h-4 w-4 text-white" />
                  </Button>
                </form>
              </div>
            </div>
          )}

          {/* --- HISTORY VIEW --- */}
          {activeView === "history" && (
            <div className="h-full overflow-y-auto p-8 animate-in fade-in duration-300 bg-zinc-50/50 dark:bg-black/20">
              <div className="max-w-4xl mx-auto">
                <h2 className="text-2xl font-bold mb-6 text-zinc-900 dark:text-zinc-100">
                  Analysis History
                </h2>

                {history.length === 0 ? (
                  <div className="text-center py-20 bg-white dark:bg-zinc-900 rounded-2xl border border-dashed border-zinc-300 dark:border-zinc-700">
                    <History className="h-10 w-10 mx-auto text-zinc-300 mb-3" />
                    <p className="text-zinc-500">
                      No history yet. Analyze a document to save results here.
                    </p>
                  </div>
                ) : (
                  <div className="grid gap-4">
                    {history.map((item) => (
                      <div
                        key={item.id}
                        onClick={() => loadHistoryItem(item)}
                        className="group bg-white dark:bg-zinc-900 p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-sm hover:shadow-md hover:border-emerald-500/50 dark:hover:border-emerald-500/50 transition-all cursor-pointer flex items-center justify-between"
                      >
                        <div className="flex items-center gap-4">
                          <div className="h-12 w-12 bg-zinc-100 dark:bg-zinc-800 rounded-lg flex items-center justify-center group-hover:bg-emerald-50 dark:group-hover:bg-emerald-900/20 transition-colors">
                            <FileText className="h-6 w-6 text-zinc-500 group-hover:text-emerald-600" />
                          </div>
                          <div>
                            <h3 className="font-semibold text-zinc-900 dark:text-zinc-100">
                              {item.fileName}
                            </h3>
                            <div className="flex items-center gap-3 text-xs text-zinc-500">
                              <span className="flex items-center gap-1">
                                <Calendar className="h-3 w-3" /> {item.date}
                              </span>
                              <Badge
                                variant="secondary"
                                className="text-[10px] h-5"
                              >
                                {item.analysis.document_type}
                              </Badge>
                              {item.model && (
                                <Badge
                                  variant="outline"
                                  className="text-[10px] h-5 opacity-70"
                                >
                                  {item.model}
                                </Badge>
                              )}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="opacity-0 group-hover:opacity-100 text-rose-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/20"
                            onClick={(e) => deleteHistoryItem(item.id, e)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                          <ChevronRight className="h-5 w-5 text-zinc-300 group-hover:text-emerald-500" />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Settings Modal (New) */}
      {showSettings && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in">
          <Card className="w-full max-w-lg shadow-2xl dark:bg-zinc-900 dark:border-zinc-800">
            <CardHeader className="relative border-b pb-4">
              <Button
                variant="ghost"
                size="icon"
                className="absolute right-4 top-4 h-8 w-8"
                onClick={() => setShowSettings(false)}
              >
                <X className="h-4 w-4" />
              </Button>
              <CardTitle>AI Settings</CardTitle>
              <CardDescription>
                Configure your preferred intelligence model.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6 pt-6">
              {/* Model Select */}
              <div className="space-y-3">
                <Label>Select AI Model</Label>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {/* GPT-4o */}
                  <div
                    onClick={() => setSelectedModel("gpt-4o")}
                    className={`cursor-pointer p-3 rounded-xl border-2 transition-all flex flex-col items-center gap-2 ${
                      selectedModel === "gpt-4o"
                        ? "border-emerald-600 bg-emerald-50 dark:bg-emerald-900/20"
                        : "border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800"
                    }`}
                  >
                    <div className="font-bold text-center">GPT-4o</div>
                    <div className="text-[10px] text-muted-foreground text-center">
                      Current Flagship
                    </div>
                    {selectedModel === "gpt-4o" && (
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    )}
                  </div>

                  {/* GPT-4o Mini */}
                  <div
                    onClick={() => setSelectedModel("gpt-4o-mini")}
                    className={`cursor-pointer p-3 rounded-xl border-2 transition-all flex flex-col items-center gap-2 ${
                      selectedModel === "gpt-4o-mini"
                        ? "border-emerald-600 bg-emerald-50 dark:bg-emerald-900/20"
                        : "border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800"
                    }`}
                  >
                    <div className="font-bold text-center">GPT-4o Mini</div>
                    <div className="text-[10px] text-muted-foreground text-center">
                      Fast & Cheap
                    </div>
                    {selectedModel === "gpt-4o-mini" && (
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    )}
                  </div>

                  {/* Gemini */}
                  <div
                    onClick={() => setSelectedModel("gemini-2.0-flash")}
                    className={`cursor-pointer p-3 rounded-xl border-2 transition-all flex flex-col items-center gap-2 ${
                      selectedModel === "gemini-2.0-flash"
                        ? "border-emerald-600 bg-emerald-50 dark:bg-emerald-900/20"
                        : "border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800"
                    }`}
                  >
                    <div className="font-bold text-center">Gemini 2.0</div>
                    <div className="text-[10px] text-muted-foreground text-center">
                      Free Tier Avail.
                    </div>
                    {selectedModel === "gemini-2.0-flash" && (
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    )}
                  </div>
                </div>
              </div>

              {/* API Keys */}
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label className="flex justify-between">
                    OpenAI API Key (for GPT models)
                    <span className="text-xs text-muted-foreground font-normal">
                      Paid
                    </span>
                  </Label>
                  <Input
                    type="password"
                    placeholder="sk-..."
                    value={openaiKey}
                    onChange={(e) => setOpenaiKey(e.target.value)}
                    className={
                      selectedModel.startsWith("gpt") && !openaiKey
                        ? "border-rose-300 ring-rose-200 ring-4"
                        : ""
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label className="flex justify-between">
                    Gemini API Key (for Gemini)
                    <span className="text-xs text-muted-foreground font-normal">
                      Free Tier Available
                    </span>
                  </Label>
                  <Input
                    type="password"
                    placeholder="AIzaSy..."
                    value={geminiKey}
                    onChange={(e) => setGeminiKey(e.target.value)}
                    className={
                      selectedModel === "gemini-2.0-flash" && !geminiKey
                        ? "border-rose-300 ring-rose-200 ring-4"
                        : ""
                    }
                  />
                </div>
              </div>

              <div className="bg-zinc-100 dark:bg-zinc-800 p-3 rounded-lg text-xs text-zinc-500">
                <p className="font-semibold mb-1">Pricing Note:</p>
                <ul className="list-disc pl-4 space-y-1">
                  <li>GPT-4o: Best quality, higher cost.</li>
                  <li>GPT-4o Mini: Good quality, very low cost.</li>
                  <li>
                    Gemini 2.0 Flash: Fast, reliable, free tier available via
                    Google AI Studio.
                  </li>
                </ul>
              </div>

              <Button onClick={saveSettings} className="w-full h-12 text-lg">
                Save & Close
              </Button>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
