"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { ChevronLeft, Send, Sparkles, User, Loader2, Bot } from "lucide-react";

import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/Alert";

type Message = {
  role: "user" | "assistant";
  content: string;
};

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content:
        "Hello! I'm Mani, your document assistant. I've analyzed your document. What would you like to know?",
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Context Data
  const [redactedText, setRedactedText] = useState("");
  const [analysisResult, setAnalysisResult] = useState(null);
  const [apiKey, setApiKey] = useState("");

  useEffect(() => {
    if (typeof window !== "undefined") {
      setRedactedText(localStorage.getItem("redactedText") || "");
      setApiKey(localStorage.getItem("gemini_api_key") || "");

      const storedAnalysis = localStorage.getItem("lastAnalysis");
      if (storedAnalysis) {
        try {
          setAnalysisResult(JSON.parse(storedAnalysis));
        } catch (e) {
          console.error(e);
        }
      }
    }
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;
    if (!apiKey) {
      alert("Please set your API Key in the Dashboard first!");
      return;
    }

    const userMsg = input;
    setInput("");
    setMessages((prev) => [...prev, { role: "user", content: userMsg }]);
    setIsLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-gemini-key": apiKey,
        },
        body: JSON.stringify({
          question: userMsg,
          redactedText,
          analysisJson: analysisResult,
        }),
      });

      if (!res.ok) {
        throw new Error("Failed to get response");
      }

      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: data.answer },
      ]);
    } catch (error) {
      console.error(error);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "I'm sorry, I encountered an error while processing your request.",
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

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
            Ask Mani
            <Sparkles className="h-4 w-4 text-emerald-500" />
          </div>
        </div>
      </header>

      <main className="flex-1 container max-w-3xl py-8 flex flex-col px-4 mx-auto h-[calc(100vh-64px)]">
        <Card className="flex-1 flex flex-col overflow-hidden border-zinc-200 dark:border-zinc-800 dark:bg-zinc-900 shadow-sm">
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {messages.map((msg, i) => (
              <div
                key={i}
                className={`flex gap-4 ${
                  msg.role === "user" ? "flex-row-reverse" : ""
                }`}
              >
                <div
                  className={`
                  h-8 w-8 rounded-full flex items-center justify-center shrink-0 text-sm font-bold
                  ${
                    msg.role === "user"
                      ? "bg-zinc-900 text-zinc-100 dark:bg-zinc-100 dark:text-zinc-900"
                      : "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400"
                  }
                `}
                >
                  {msg.role === "user" ? <User className="h-4 w-4" /> : "M"}
                </div>
                <div
                  className={`
                  rounded-2xl px-4 py-3 max-w-[85%] text-sm leading-relaxed shadow-sm
                  ${
                    msg.role === "user"
                      ? "bg-zinc-900 text-zinc-100 dark:bg-zinc-100 dark:text-zinc-900 rounded-tr-none"
                      : "bg-white border text-zinc-800 dark:bg-zinc-800 dark:border-zinc-700 dark:text-zinc-200 rounded-tl-none"
                  }
                `}
                >
                  <p className="whitespace-pre-wrap">{msg.content}</p>
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex gap-4">
                <div className="h-8 w-8 rounded-full flex items-center justify-center shrink-0 bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400">
                  M
                </div>
                <div className="bg-white border dark:bg-zinc-800 dark:border-zinc-700 rounded-2xl rounded-tl-none px-4 py-3 flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin text-zinc-400" />
                  <span className="text-xs text-zinc-500">
                    Mani is thinking...
                  </span>
                </div>
              </div>
            )}
            <div ref={scrollRef} />
          </div>
          <div className="p-4 border-t dark:border-zinc-800 bg-white dark:bg-zinc-900/50">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="flex gap-2"
            >
              <Input
                placeholder="Ask about the document..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                className="flex-1 dark:bg-zinc-950 dark:border-zinc-700"
                disabled={isLoading}
              />
              <Button
                type="submit"
                size="icon"
                disabled={!input.trim() || isLoading}
              >
                <Send className="h-4 w-4" />
              </Button>
            </form>
          </div>
        </Card>
      </main>
    </div>
  );
}
