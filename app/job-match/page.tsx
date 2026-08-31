"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import FileUpload from "@/components/FileUpload";

export default function JobMatchPage() {
  const router = useRouter();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [jobDescription, setJobDescription] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleAnalyze() {
    if (!selectedFile) {
      alert("Please select your CV.");
      return;
    }

    if (!jobDescription.trim()) {
      alert("Please paste the job description.");
      return;
    }

    setLoading(true);

    try {
      const formData = new FormData();
      formData.append("file", selectedFile);
      formData.append("jobDescription", jobDescription);
      formData.append("operation", "job-match");

      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.message);
        return;
      }

      window.sessionStorage.setItem("careerpilotai:document", JSON.stringify(data.document));
      window.sessionStorage.setItem("careerpilotai:document-type", data.fileType);
      router.push("/workspace");
    } catch (error) {
      console.error(error);
      alert("Something went wrong while matching your CV.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-950 px-6 py-16 text-slate-100">
      <div className="mx-auto max-w-5xl">
        <div className="mb-10 text-center">
          <div className="mb-4 inline-flex items-center rounded-full border border-emerald-400/30 bg-emerald-500/10 px-4 py-2 text-sm font-medium text-emerald-200">
            Job-fit analysis
          </div>
          <h1 className="text-4xl font-black tracking-tight text-white md:text-5xl">
            Match your CV to the role you want.
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-slate-300">
            Upload your CV and paste the job description to find keyword gaps, skill mismatches, and the best opportunities for improvement.
          </p>
        </div>

        <div className="rounded-[2rem] border border-white/10 bg-slate-900/80 p-6 md:p-8">
          <div className="mb-8 flex items-center justify-between gap-4 border-b border-white/10 pb-5">
            <div>
              <p className="text-sm uppercase tracking-[0.2em] text-emerald-300">Step 1</p>
              <h2 className="mt-2 text-2xl font-bold text-white">Upload your CV</h2>
            </div>
            <div className="rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3 py-1 text-sm text-emerald-200">
              PDF or DOCX
            </div>
          </div>

          <FileUpload selectedFile={selectedFile} onFileSelect={setSelectedFile} />

          <div className="mt-10">
            <h2 className="text-2xl font-bold text-white">Step 2: Job description</h2>
            <p className="mt-2 text-slate-300">Paste the full job description to compare your experience against the role.</p>
            <textarea
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="Paste the job description here..."
              className="mt-4 h-56 w-full rounded-2xl border border-white/10 bg-slate-950/60 p-4 text-slate-100 placeholder:text-slate-400 focus:border-cyan-400 focus:outline-none"
            />
          </div>

          <button
            onClick={handleAnalyze}
            disabled={loading}
            className="mt-8 w-full rounded-full bg-gradient-to-r from-emerald-400 to-teal-500 px-6 py-4 text-lg font-bold text-slate-950 shadow-lg shadow-emerald-500/20 transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Analyzing role fit..." : "Analyze job match"}
          </button>
        </div>
      </div>
    </main>
  );
}