"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import FileUpload from "@/components/FileUpload";

export default function ImproveCVPage() {
  const router = useRouter();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [jobDescription, setJobDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleAnalyze() {
    if (!selectedFile) {
      alert("Please select a CV first.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const formData = new FormData();
      formData.append("file", selectedFile);
      formData.append("jobDescription", jobDescription);
      formData.append("operation", "improve");

      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();
      if (response.ok) {
        window.sessionStorage.setItem("careerpilotai:document", JSON.stringify(data.document));
        window.sessionStorage.setItem("careerpilotai:document-type", data.fileType);
        router.push("/workspace");
      } else {
        throw new Error(data.message || "Could not analyze this document.");
      }
    } catch (error) {
      console.error(error);
      setError(error instanceof Error ? error.message : "Something went wrong while improving your CV.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-950 px-6 py-16 text-slate-100">
      <div className="mx-auto max-w-5xl">
        <div className="mb-10 text-center">
          <div className="mb-4 inline-flex items-center rounded-full border border-violet-400/30 bg-violet-500/10 px-4 py-2 text-sm font-medium text-violet-200">
            Resume improvement studio
          </div>
          <h1 className="text-4xl font-black tracking-tight text-white md:text-5xl">
            Improve your CV with AI-powered insight.
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-slate-300">
            Upload your current CV and let the platform strengthen the language, structure, and role-fit of your application.
          </p>
        </div>

        <div className="rounded-[2rem] border border-white/10 bg-slate-900/80 p-6 md:p-8">
          <div className="mb-8 flex items-center justify-between gap-4 border-b border-white/10 pb-5">
            <div>
              <p className="text-sm uppercase tracking-[0.2em] text-violet-300">Upload</p>
              <h2 className="mt-2 text-2xl font-bold text-white">Current CV</h2>
            </div>
            <div className="rounded-full border border-violet-400/30 bg-violet-500/10 px-3 py-1 text-sm text-violet-200">
              PDF or DOCX
            </div>
          </div>

          <div className="mt-6">
            <FileUpload selectedFile={selectedFile} onFileSelect={setSelectedFile} />
          </div>

          <div className="mt-10">
            <h3 className="text-xl font-semibold text-white">Target role</h3>
            <textarea
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="Paste the job description here to tailor the rewrite and highlight the right keywords..."
              className="mt-4 h-40 w-full rounded-2xl border border-white/10 bg-slate-950/60 p-4 text-slate-100 placeholder:text-slate-400 focus:border-cyan-400 focus:outline-none"
            />
          </div>

          <button
            onClick={handleAnalyze}
            disabled={loading}
            className="mt-8 w-full rounded-full bg-gradient-to-r from-violet-500 to-indigo-500 px-6 py-4 text-lg font-bold text-white shadow-lg shadow-violet-500/20 transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Improving your CV..." : "Analyze and improve"}
          </button>

          {error ? <p className="mt-5 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">{error}</p> : null}
        </div>
      </div>
    </main>
  );
}