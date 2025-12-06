"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  FileText,
  Shield,
  Upload,
  AlertCircle,
  Loader2,
  FileType,
} from "lucide-react";

import { Button } from "@/components/ui/Button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/Alert";

export default function UploadPage() {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const [error, setError] = useState("");
  const [isDragging, setIsDragging] = useState(false);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFile = e.dataTransfer.files[0];
      validateAndSetFile(droppedFile);
    }
  };

  const validateAndSetFile = (selectedFile: File) => {
    const validTypes = [
      "application/pdf",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "text/plain",
    ];

    const isValidType =
      validTypes.includes(selectedFile.type) ||
      selectedFile.name.endsWith(".docx") ||
      selectedFile.name.endsWith(".txt") ||
      selectedFile.name.endsWith(".pdf");

    if (!isValidType) {
      setError("Invalid file type. Please upload PDF, DOCX, or TXT.");
      return;
    }
    if (selectedFile.size > 5 * 1024 * 1024) {
      // 5MB limit
      setError("File size exceeds 5MB limit.");
      return;
    }
    setFile(selectedFile);
    setError("");
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      validateAndSetFile(e.target.files[0]);
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      setError("Please select a file first.");
      return;
    }

    setIsUploading(true);
    setError("");

    try {
      const formData = new FormData();
      formData.append("file", file);

      // UPDATED ENDPOINT
      const response = await fetch("/api/process-document", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to process document");
      }

      // Store in localStorage for the dashboard to access content
      localStorage.setItem("originalText", data.rawText);
      localStorage.setItem("redactedText", data.redactedText);
      localStorage.setItem("fileName", file.name);

      // Clear previous analysis
      localStorage.removeItem("lastAnalysis");

      router.push("/dashboard");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Error processing file";
      setError(msg);
      console.error(err);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 flex flex-col items-center justify-center p-4">
      <Link
        href="/"
        className="absolute top-8 left-8 flex items-center gap-2 font-bold text-lg text-zinc-800 dark:text-zinc-100 hover:opacity-80 transition-opacity"
      >
        <Shield className="h-6 w-6 text-emerald-600" />
        <span>Dastavej-Mitra</span>
      </Link>

      <Card className="w-full max-w-md shadow-xl border-zinc-200 dark:border-zinc-800 dark:bg-zinc-900 transition-all">
        <CardHeader className="text-center pb-2">
          <div className="mx-auto w-12 h-12 bg-emerald-100 dark:bg-emerald-900/30 rounded-full flex items-center justify-center mb-4">
            <Upload className="h-6 w-6 text-emerald-600 dark:text-emerald-500" />
          </div>
          <CardTitle className="text-2xl font-bold dark:text-zinc-100">
            Upload Document
          </CardTitle>
          <CardDescription className="dark:text-zinc-400">
            Securely upload your legal, financial, or medical file.
            <br />
            Supports <strong>PDF, DOCX, TXT</strong> (Max 5MB).
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleUpload} className="space-y-6">
            <div className="grid w-full items-center gap-4">
              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={`
                  border-2 border-dashed rounded-xl p-8 text-center transition-all cursor-pointer group
                  ${
                    isDragging
                      ? "border-emerald-500 bg-emerald-100/50 dark:bg-emerald-900/30 scale-105"
                      : file
                      ? "border-emerald-500 bg-emerald-50 dark:bg-emerald-900/10"
                      : "border-zinc-300 dark:border-zinc-700 hover:border-emerald-400 dark:hover:border-emerald-600 hover:bg-zinc-50 dark:hover:bg-zinc-800/50"
                  }
                `}
                onClick={() => document.getElementById("file-upload")?.click()}
              >
                <Input
                  id="file-upload"
                  type="file"
                  accept="application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"
                  className="hidden"
                  onChange={handleFileChange}
                />

                {file ? (
                  <div className="flex flex-col items-center gap-2 animate-in zoom-in-50">
                    <div className="bg-emerald-100 dark:bg-emerald-900/40 p-2 rounded-lg">
                      <FileType className="h-8 w-8 text-emerald-600 dark:text-emerald-400" />
                    </div>
                    <p className="font-medium text-emerald-900 dark:text-emerald-100">
                      {file.name}
                    </p>
                    <p className="text-xs text-emerald-700 dark:text-emerald-300/70">
                      {(file.size / 1024).toFixed(1)} KB
                    </p>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        setFile(null);
                      }}
                      className="mt-2 text-emerald-700 hover:text-emerald-900 hover:bg-emerald-100 dark:text-emerald-400 dark:hover:bg-emerald-900/30"
                    >
                      Change File
                    </Button>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-2 text-muted-foreground group-hover:text-zinc-600 dark:group-hover:text-zinc-300 transition-colors">
                    <Upload
                      className={`h-8 w-8 mb-1 ${
                        isDragging ? "text-emerald-600 scale-110" : "opacity-50"
                      } transition-all`}
                    />
                    <p className="font-medium">
                      {isDragging
                        ? "Drop file here"
                        : "Drag & drop or Click to browse"}
                    </p>
                    <p className="text-xs opacity-70">PDF, DOCX, or TXT</p>
                  </div>
                )}
              </div>
            </div>

            {error && (
              <Alert
                variant="destructive"
                className="bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-900/50 text-red-800 dark:text-red-300"
              >
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Error</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <Button
              className="w-full h-11 text-base shadow-lg shadow-emerald-500/20"
              type="submit"
              disabled={!file || isUploading}
            >
              {isUploading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Processing & Redacting...
                </>
              ) : (
                "Secure Upload & Analyze"
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      <p className="mt-8 text-center text-sm text-muted-foreground max-w-sm">
        <Shield className="h-3 w-3 inline mr-1 text-emerald-600" />
        We process your data using client-side logic and secure API endpoints.
        No data is permanently stored.
      </p>

      {/* Supported Documents Table */}
      <Card className="w-full max-w-4xl mt-12 shadow-md border-zinc-200 dark:border-zinc-800 dark:bg-zinc-900/50">
        <CardHeader>
          <CardTitle className="text-xl font-bold dark:text-zinc-100 flex items-center gap-2">
            <FileText className="h-5 w-5 text-emerald-600" />
            Supported Document Types
          </CardTitle>
          <CardDescription className="dark:text-zinc-400">
            Our AI is optimized to analyze these specific document categories.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300">
                <tr>
                  <th className="p-3 font-medium rounded-tl-lg">Code</th>
                  <th className="p-3 font-medium">Document Type</th>
                  <th className="p-3 font-medium rounded-tr-lg">
                    Best Feature to Test
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                {[
                  {
                    code: "DOC-MED",
                    type: "Medical Diagnostic Report",
                    feature: "Medical terminology & interpretation",
                  },
                  {
                    code: "DOC-INS",
                    type: "Insurance Policy",
                    feature: "Exclusions + fine print traps",
                  },
                  {
                    code: "DOC-JOB",
                    type: "Offer Letter + Bond",
                    feature: "Notice, HR clauses, salary breakdown",
                  },
                  {
                    code: "DOC-LEASE",
                    type: "House Rental Agreement",
                    feature: "Deposits, owner/tenant responsibilities",
                  },
                  {
                    code: "DOC-CREDIT",
                    type: "Credit Card Terms",
                    feature: "Hidden fees, finance charges",
                  },
                  {
                    code: "DOC-DATA",
                    type: "Data Privacy Consent Form",
                    feature: "PII & consent extraction",
                  },
                  {
                    code: "DOC-EDU",
                    type: "Education Institute Bond + Fee Policy",
                    feature: "Refund tricks, penalty demands",
                  },
                  {
                    code: "DOC-SERVICE",
                    type: "Software SaaS Service Agreement",
                    feature: "Subscription auto-renew penalties",
                  },
                  {
                    code: "DOC-GOVT",
                    type: "Government Notice Format",
                    feature: "Official language & compliance",
                  },
                ].map((doc, idx) => (
                  <tr
                    key={idx}
                    className="hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors"
                  >
                    <td className="p-3 font-mono text-xs text-zinc-500 dark:text-zinc-500">
                      {doc.code}
                    </td>
                    <td className="p-3 font-medium text-zinc-800 dark:text-zinc-200">
                      {doc.type}
                    </td>
                    <td className="p-3 text-zinc-600 dark:text-zinc-400">
                      {doc.feature}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
