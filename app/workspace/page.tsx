"use client";

import { useSearchParams } from "next/navigation";
import { startTransition, Suspense, useEffect, useState } from "react";

type CareerDocument = {
  title?: string;
  candidate?: { name?: string; headline?: string; contact?: string };
  summary?: string;
  sections?: { title?: string; content?: string; bullets?: string[] }[];
  analysis?: string;
  recommendations?: string[];
};

function normalizeDocument(value: unknown): CareerDocument {
  const raw = value && typeof value === "object" ? value as Record<string, unknown> : {};
  const rawSections = Array.isArray(raw.sections) ? raw.sections : [];
  const sections = rawSections
    .filter((section): section is Record<string, unknown> => Boolean(section) && typeof section === "object")
    .map((section) => ({
      title: typeof section.title === "string" ? section.title : "Section",
      content: typeof section.content === "string" ? section.content : String(section.content || ""),
      bullets: Array.isArray(section.bullets) ? section.bullets.filter((item): item is string => typeof item === "string" && Boolean(item.trim())) : [],
    }))
    .filter((section) => section.content.trim() || section.bullets.length);
  const rawRecommendations = Array.isArray(raw.recommendations)
    ? raw.recommendations
    : typeof raw.recommendations === "string" ? [raw.recommendations] : [];

  return {
    title: typeof raw.title === "string" ? raw.title : "Career document",
    candidate: raw.candidate && typeof raw.candidate === "object" ? raw.candidate as CareerDocument["candidate"] : undefined,
    summary: typeof raw.summary === "string" ? raw.summary : "",
    sections,
    analysis: typeof raw.analysis === "string" ? raw.analysis : "",
    recommendations: rawRecommendations.filter((item): item is string => typeof item === "string"),
  };
}

type ChatMessage = {
  role: "user" | "assistant";
  text: string;
};

function inferSectionTarget(request: string): string {
  const text = request.toLowerCase();

  if (/(summary|profile|overview|professional profile)/.test(text)) return "Summary";
  if (/(experience|work history|employment|job history)/.test(text)) return "Experience";
  if (/(education|qualification|degree|school|university|course)/.test(text)) return "Education";
  if (/(skills|technical|core skills|competencies)/.test(text)) return "Skills";
  if (/(projects|portfolio|project)/.test(text)) return "Projects";
  if (/(certifications|certificate|licenses|awards)/.test(text)) return "Certifications";
  if (/(interests|hobbies|activities)/.test(text)) return "Interests";

  return "Summary";
}

function buildUpdatedDocumentForSection(currentDocument: CareerDocument | null, request: string, patch: Record<string, unknown>): CareerDocument | null {
  if (!currentDocument) {
    return currentDocument;
  }

  const nextDocument = {
    ...currentDocument,
    sections: [...(currentDocument.sections || [])],
  };

  const target = inferSectionTarget(request);
  const incomingSection = patch.updatedSection && typeof patch.updatedSection === "object" ? patch.updatedSection as Record<string, unknown> : null;
  const updatedSummary = typeof patch.updatedSummary === "string" ? patch.updatedSummary : undefined;

  if (updatedSummary && target === "Summary") {
    nextDocument.summary = updatedSummary;
    return nextDocument;
  }

  const normalizedIncoming = incomingSection
    ? {
        title: typeof incomingSection.title === "string" ? incomingSection.title : target,
        content: typeof incomingSection.content === "string" ? incomingSection.content : "",
        bullets: Array.isArray(incomingSection.bullets)
          ? incomingSection.bullets.filter((item): item is string => typeof item === "string")
          : [],
      }
    : null;

  if (!normalizedIncoming) {
    return nextDocument;
  }

  const sectionIndex = nextDocument.sections?.findIndex((section) => {
    const title = (section.title || "").toLowerCase();
    return title.includes(target.toLowerCase()) || target.toLowerCase().includes(title);
  }) ?? -1;

  if (sectionIndex >= 0) {
    nextDocument.sections![sectionIndex] = normalizedIncoming;
  } else {
    nextDocument.sections = [...(nextDocument.sections || []), normalizedIncoming];
  }

  return nextDocument;
}

function buildCreateCvContextMessage(): { message: string; metadata: Record<string, unknown> } | null {
  if (typeof window === "undefined") {
    return null;
  }

  const stored = window.sessionStorage.getItem("careerpilotai:create-cv-context");

  if (!stored) {
    return null;
  }

  try {
    const parsed = JSON.parse(stored) as {
      fullName?: string;
      email?: string;
      phone?: string;
      aboutYou?: string;
      extraNotes?: string;
    };

    const message = [
      parsed.fullName ? `Name: ${parsed.fullName}` : null,
      parsed.email ? `Email: ${parsed.email}` : null,
      parsed.phone ? `Phone: ${parsed.phone}` : null,
      parsed.aboutYou?.trim() ? `Background: ${parsed.aboutYou}` : null,
      parsed.extraNotes?.trim() ? `Additional Notes: ${parsed.extraNotes}` : null,
    ].filter(Boolean).join("\n\n");

    return message.length ? { message, metadata: parsed } : null;
  } catch {
    return null;
  }
}

function WorkspacePageContent() {
  const searchParams = useSearchParams();
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [document, setDocument] = useState<CareerDocument | null>(null);
  const [sourceType, setSourceType] = useState("");
  const [exportFormat, setExportFormat] = useState<"pdf" | "docx">("docx");
  const [isExporting, setIsExporting] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState("");
  const [missingInfo, setMissingInfo] = useState<string[]>([]);
  const [userAdditions, setUserAdditions] = useState("");

  useEffect(() => {
    const stored = window.sessionStorage.getItem("careerpilotai:document");
    const storedType = window.sessionStorage.getItem("careerpilotai:document-type") || "";

    if (stored) {
      try {
        startTransition(() => {
          setDocument(normalizeDocument(JSON.parse(stored)));
          setSourceType(storedType);
          setExportFormat(storedType === "application/pdf" ? "pdf" : "docx");
        });
      } catch {
        window.sessionStorage.removeItem("careerpilotai:document");
      }
    }

    const source = searchParams.get("source");

    if (source !== "create-cv") {
      return;
    }

    const createCvContext = buildCreateCvContextMessage();

    if (!createCvContext) {
      startTransition(() => setMessages([]));
      return;
    }

    startTransition(() => setMessages([{ role: "user", text: createCvContext.message }]));

    void (async () => {
      setIsSending(true);
      setError("");
      try {
        const response = await fetch("/api/ai/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            messages: [{ role: "user", content: createCvContext.message }],
            systemPrompt: `You are an expert CV writer and career coach. Your job is to create a professional, ATS-friendly CV from the user's information.

CRITICAL INSTRUCTIONS:
1. Use ONLY facts provided by the user. Never invent employers, dates, grades, projects, contact details, metrics, or qualifications.
2. Identify any missing critical information (education, work experience, key skills, certifications).
3. Return ONLY valid JSON with this exact shape - DO NOT include any "CV" or document title heading:

{
  "title": "Professional Resume",
  "candidate": { 
    "name": "user's full name if provided, otherwise empty string", 
    "headline": "target role or accurate professional descriptor", 
    "contact": "email | phone | location, using ONLY supplied details" 
  },
  "summary": "3-4 concise, specific sentences in professional voice highlighting key strengths",
  "sections": [
    { 
      "title": "standard section heading (Education, Experience, Skills, Projects, Certifications, Interests, etc.)", 
      "bullets": ["achievement-focused bullet points with specific metrics and results"] 
    }
  ],
  "analysis": "Brief quality assessment of the CV",
  "recommendations": [
    "CRITICAL: List specific missing information that would strengthen the CV",
    "For example: 'Add your GPA if 3.5 or higher', 'Include 2-3 quantifiable achievements from your role', 'Add certifications or relevant coursework'"
  ]
}

IMPORTANT:
- Do NOT add any decorative headings like "CV" or "Resume" at the top
- Make recommendations VERY SPECIFIC about what information is missing
- Include professional section headings like Education, Experience, Skills, Projects
- Turn facts into strong achievement-focused bullets with numbers/metrics where possible
- Keep the summary concise and impactful
- Only include sections that have meaningful content`,
            responseFormat: "json_object",
            temperature: 0.2,
            maxTokens: 2200,
          }),
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data?.message || "Could not generate the CV.");
        const generated = normalizeDocument(data?.data?.parsed);
        setDocument(generated);
        
        // Capture missing information from recommendations
        if (generated.recommendations && generated.recommendations.length > 0) {
          setMissingInfo(generated.recommendations);
        }
        setSourceType("created");
        window.sessionStorage.setItem("careerpilotai:document", JSON.stringify(generated));
        window.sessionStorage.setItem("careerpilotai:document-type", "created");
      } catch (caughtError) {
        setError(caughtError instanceof Error ? caughtError.message : "Could not generate the CV.");
      } finally {
        setIsSending(false);
      }
    })();
  }, [searchParams]);

  async function handleExport() {
    if (!document || isExporting) return;
    setIsExporting(true);
    setError("");
    try {
      const response = await fetch("/api/export", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ format: exportFormat, document }),
      });
      if (!response.ok) {
        const data = await response.json();
        throw new Error(data?.message || "Export failed.");
      }
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = window.document.createElement("a");
      link.href = url;
      link.download = `${(document.title || "career-document").replace(/[^a-z0-9]+/gi, "-").toLowerCase()}.${exportFormat}`;
      link.click();
      URL.revokeObjectURL(url);
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : "Export failed.");
    } finally {
      setIsExporting(false);
    }
  }

  async function handleSend() {
    if (!input.trim() || isSending) {
      return;
    }

    const trimmedInput = input.trim();
    const userMessage = { role: "user" as const, text: trimmedInput };
    const nextMessages = [...messages, userMessage];

    const isCvEditRequest = /(edit|update|rewrite|improve|change|refine|fix|rephrase|summary|experience|skills|projects|education|section)/i.test(trimmedInput)
      && /(cv|resume|profile|document|career)/i.test(trimmedInput);

    setMessages(nextMessages);
    setInput("");
    setError("");
    setIsSending(true);

    try {
      if (isCvEditRequest) {
        const storedContext = window.sessionStorage.getItem("careerpilotai:create-cv-context");
        const baseContext = storedContext ? JSON.parse(storedContext) : {};
        const targetSectionName = inferSectionTarget(trimmedInput);
        const currentDocumentText = document ? JSON.stringify(document) : "No document has been created yet.";

        const editPrompt = [
          baseContext.fullName ? `Name: ${baseContext.fullName}` : null,
          baseContext.email ? `Email: ${baseContext.email}` : null,
          baseContext.phone ? `Phone: ${baseContext.phone}` : null,
          baseContext.aboutYou?.trim() ? `Background: ${baseContext.aboutYou}` : null,
          baseContext.extraNotes?.trim() ? `Additional Notes: ${baseContext.extraNotes}` : null,
          `Current CV document: ${currentDocumentText}`,
          `Target section to edit: ${targetSectionName}`,
          `Requested CV edit: ${trimmedInput}`,
        ]
          .filter(Boolean)
          .join("\n\n");

        const response = await fetch("/api/ai/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            messages: [{ role: "user", content: editPrompt }],
            systemPrompt: `You are an expert CV editor. Update only the target section requested by the user. Preserve all other sections exactly as they are.

Rules:
- If the user asks to edit the summary/profile, return a JSON object with "updatedSummary" as the revised summary text.
- If the user asks to edit a section like Experience, Skills, Education, Projects, Certifications, or Interests, return a JSON object with "updatedSection" containing the exact revised section object.
- Keep all other sections untouched.
- Use only the facts provided by the user.
- Do not invent jobs, dates, grades, contact details, metrics, or qualifications.
- Return valid JSON only with this exact shape:
{
  "targetSection": "Summary or the actual section title",
  "updatedSummary": "only if updating summary/profile",
  "updatedSection": { "title": "Section Name", "bullets": ["bullet point"] }
}

Important:
- Do not add a large "CV" title heading.
- Only rewrite the requested section.
- Keep the rest of the CV intact and polished.`,
            responseFormat: "json_object",
            temperature: 0.2,
            maxTokens: 2200,
          }),
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data?.message || "Could not update the CV.");
        }

        const updatedDocument = buildUpdatedDocumentForSection(document, trimmedInput, data?.data?.parsed || {});
        if (updatedDocument) {
          setDocument(updatedDocument);
          setMissingInfo(updatedDocument.recommendations || []);
          window.sessionStorage.setItem("careerpilotai:document", JSON.stringify(updatedDocument));
          window.sessionStorage.setItem("careerpilotai:document-type", "created");
        }

        setMessages(nextMessages);
        return;
      }

      const response = await fetch("/api/ai/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messages: nextMessages.map((message) => ({
            role: message.role,
            content: message.text,
          })),
          systemPrompt: `You are a career assistant. The user is asking for advice based on their background and career goals. Keep answers practical, concise, and relevant to job applications, career growth, and CV/resume improvement.

If the user is providing additional information to improve their CV, acknowledge the new details and briefly explain how they strengthen their application.

Current AI document context:
${document ? JSON.stringify(document) : "No document has been provided yet."}`,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data?.message || "Failed to get a response from the AI.");
      }

      const aiText = data?.data?.content || "I’m here and ready to help.";
      setMessages([...nextMessages, { role: "assistant", text: aiText }]);
    } catch (caughtError) {
      const message = caughtError instanceof Error ? caughtError.message : "Something went wrong.";
      setError(message);
      setMessages([
        ...nextMessages,
        {
          role: "assistant",
          text: "I’m sorry, I couldn’t generate a response right now.",
        },
      ]);
    } finally {
      setIsSending(false);
    }
  }

  async function handleUpdateCvWithInfo() {
    if (!userAdditions.trim() || !document || isSending) {
      return;
    }

    const latestInfo = userAdditions.trim();
    const rawContext = window.sessionStorage.getItem("careerpilotai:create-cv-context");
    const originalContext = rawContext ? JSON.parse(rawContext) : {};

    const regeneratedPrompt = [
      originalContext.fullName ? `Name: ${originalContext.fullName}` : null,
      originalContext.email ? `Email: ${originalContext.email}` : null,
      originalContext.phone ? `Phone: ${originalContext.phone}` : null,
      originalContext.aboutYou?.trim() ? `Background: ${originalContext.aboutYou}` : null,
      originalContext.extraNotes?.trim() ? `Additional Notes: ${originalContext.extraNotes}` : null,
      `Additional information to include: ${latestInfo}`,
    ]
      .filter(Boolean)
      .join("\n\n");

    setError("");
    setIsSending(true);

    try {
      const response = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [{ role: "user", content: regeneratedPrompt }],
          systemPrompt: `You are an expert CV writer and career coach. Regenerate the user's CV using all original details plus the additional information they provided below. Keep it professional, ATS-friendly, and fact-based.

Rules:
- Use only the information provided by the user.
- Do not invent jobs, dates, grades, or contact details.
- Return valid JSON only with this exact structure:
{
  "title": "Professional Resume",
  "candidate": { "name": "full name or empty string", "headline": "target role or descriptor", "contact": "email | phone | location using only provided details" },
  "summary": "3-4 concise, specific sentences",
  "sections": [{ "title": "Section Name", "bullets": ["bullet point"] }],
  "analysis": "brief quality note",
  "recommendations": ["specific missing information that would strengthen the CV"]
}

Important:
- Do not add a large "CV" heading.
- The generated document should reflect the additional information and update the preview content.
- Keep the resume polished and professional.`,
          responseFormat: "json_object",
          temperature: 0.2,
          maxTokens: 2200,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data?.message || "Could not update the CV.");
      }

      const updatedDocument = normalizeDocument(data?.data?.parsed);
      setDocument(updatedDocument);
      setMissingInfo(updatedDocument.recommendations || []);
      setSourceType("created");
      window.sessionStorage.setItem("careerpilotai:document", JSON.stringify(updatedDocument));
      window.sessionStorage.setItem("careerpilotai:document-type", "created");

      setMessages((previousMessages) => [
        ...previousMessages,
        {
          role: "assistant",
          text: "✅ Your CV has been updated with the new information and the resume preview above was refreshed.",
        },
      ]);

      setUserAdditions("");
    } catch (caughtError) {
      const message = caughtError instanceof Error ? caughtError.message : "Failed to update CV.";
      setError(message);
      setMessages((previousMessages) => [
        ...previousMessages,
        {
          role: "assistant",
          text: `❌ I couldn’t update the CV preview: ${message}. Please try again.`,
        },
      ]);
    } finally {
      setIsSending(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-950 px-6 py-8 text-slate-100">
      <div className="mx-auto max-w-7xl">
        <header className="mb-6 flex items-center justify-between rounded-full border border-white/10 bg-white/5 px-5 py-3 backdrop-blur-xl">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-cyan-400 to-blue-600 text-lg font-bold text-white">
              C
            </div>
            <div>
              <div className="text-lg font-semibold text-white">CareerPilot</div>
              <div className="text-xs text-cyan-300">AI workspace</div>
            </div>
          </div>
          <div className="flex gap-3">
            <select
              value={exportFormat}
              onChange={(event) => setExportFormat(event.target.value as "pdf" | "docx")}
              className="rounded-full border border-white/10 bg-slate-900 px-3 py-2 text-sm text-white focus:border-cyan-400 focus:outline-none"
              aria-label="Export format"
            >
              <option value="pdf">PDF</option>
              <option value="docx">DOCX</option>
            </select>
            <button
              type="button"
              onClick={() => void handleExport()}
              disabled={!document || isExporting}
              className="rounded-full bg-cyan-400 px-4 py-2 text-sm font-bold text-slate-950 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isExporting ? "Exporting..." : "Export"}
            </button>
          </div>
        </header>

        {missingInfo.length > 0 && (
          <div className="mb-6 rounded-[1.5rem] border border-amber-500/30 bg-amber-500/10 p-5">
            <div className="mb-4">
              <h3 className="flex items-center gap-2 text-lg font-bold text-amber-200">
                <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                </svg>
                Complete your CV to improve it
              </h3>
              <p className="mt-2 text-sm text-amber-100">Add the following information to make your CV stronger and more competitive:</p>
            </div>
            <ul className="mb-4 space-y-2">
              {missingInfo.map((item, index) => (
                <li key={index} className="flex gap-2 text-sm text-amber-50">
                  <span className="text-amber-300">•</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <div className="space-y-3">
              <label htmlFor="additional-info" className="block text-sm font-semibold text-amber-100">
                Share additional information (optional):
              </label>
              <textarea
                id="additional-info"
                value={userAdditions}
                onChange={(e) => setUserAdditions(e.target.value)}
                placeholder="Add any additional details, achievements, certifications, or information that would strengthen your CV..."
                className="w-full rounded-lg border border-amber-500/20 bg-slate-950/60 p-3 text-sm text-amber-50 placeholder:text-slate-400 focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                rows={3}
              />
              <button
                type="button"
                onClick={() => void handleUpdateCvWithInfo()}
                disabled={!userAdditions.trim() || isSending}
                className="w-full rounded-lg bg-amber-500/20 px-4 py-2 text-sm font-semibold text-amber-100 hover:bg-amber-500/30 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isSending ? "Updating CV..." : "Update CV with this information"}
              </button>
            </div>
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <section className="rounded-[2rem] border border-white/10 bg-slate-900/80 p-5">
            <div className="mb-5 flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <p className="text-sm uppercase tracking-[0.18em] text-cyan-300">AI document</p>
              </div>
              <div className="rounded-full border border-white/10 px-3 py-1 text-sm text-slate-400">{sourceType === "created" ? "Created with AI" : sourceType ? "Analyzed upload" : "Waiting for content"}</div>
            </div>

            {document ? (
              <div className="resume-paper space-y-6 rounded-sm border border-slate-200 bg-[#fffdf8] p-6 shadow-2xl sm:p-10">
                <div className="border-b border-slate-200 pb-5 text-slate-900">
                  {document.candidate?.name ? <h2 className="text-3xl font-black tracking-tight">{document.candidate.name}</h2> : null}
                  {document.candidate?.headline ? <p className="mt-1 text-sm font-semibold uppercase tracking-[0.16em] text-cyan-700">{document.candidate.headline}</p> : null}
                  {document.candidate?.contact ? <p className="mt-3 text-sm text-slate-600">{document.candidate.contact}</p> : null}
                </div>
                {document.summary ? <div><h2 className="mb-2 text-xs font-black uppercase tracking-[0.2em] text-cyan-700">Professional profile</h2><p className="leading-7 text-slate-700">{document.summary}</p></div> : null}
                {(document.sections || []).map((section, index) => (
                  <div key={`${section.title}-${index}`}>
                    <h2 className="mb-2 border-b-2 border-cyan-600/30 pb-1 text-sm font-black uppercase tracking-[0.16em] text-cyan-800">{section.title || "Section"}</h2>
                    {section.bullets?.length ? <ul className="list-disc space-y-2 pl-5 leading-7 text-slate-700">{section.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}</ul> : <p className="whitespace-pre-wrap leading-7 text-slate-700">{section.content}</p>}
                  </div>
                ))}
                {document.analysis ? <div className="border-t border-white/10 pt-5"><h2 className="mb-2 text-lg font-bold text-cyan-300">AI analysis</h2><p className="leading-7 text-slate-300">{document.analysis}</p></div> : null}
                {document.recommendations?.length ? <div className="border-t border-white/10 pt-5"><h2 className="mb-2 text-lg font-bold text-cyan-300">Recommendations</h2><ul className="list-disc space-y-2 pl-5 text-slate-300">{document.recommendations.map((item) => <li key={item}>{item}</li>)}</ul></div> : null}
              </div>
            ) : <div className="rounded-[1.5rem] border border-dashed border-white/10 bg-slate-950/60 p-8 text-center text-slate-400">Upload a document or create a CV to begin AI analysis.</div>}
          </section>

          <aside className="rounded-[2rem] border border-white/10 bg-slate-900/80 p-5">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <p className="text-sm uppercase tracking-[0.18em] text-violet-300">AI assistant</p>
                <h2 className="mt-2 text-2xl font-bold text-white">Career coach</h2>
              </div>
            </div>

            {messages.length > 0 ? (
              <div className="space-y-4 rounded-[1.5rem] border border-white/10 bg-slate-950/60 p-4">
                {messages.map((message, index) => (
                  <div
                    key={`${message.role}-${index}`}
                    className={message.role === "assistant" ? "rounded-2xl bg-cyan-500/10 p-3 text-slate-100" : "rounded-2xl bg-white/5 p-3 text-slate-200"}
                  >
                    <div className="mb-1 text-xs uppercase tracking-[0.15em] text-slate-400">
                      {message.role === "assistant" ? "AI" : "You"}
                    </div>
                    <p className="leading-6">{message.text}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-[1.5rem] border border-dashed border-white/10 bg-slate-950/60 p-4 text-sm text-slate-400">
                Start a conversation with CareerPilotAI.
              </div>
            )}

            {error ? <div className="mt-3 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-200">{error}</div> : null}

            <div className="mt-4 flex gap-3">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && !event.shiftKey) {
                    event.preventDefault();
                    void handleSend();
                  }
                }}
                placeholder="Ask the AI to rewrite or improve a section..."
                className="flex-1 rounded-full border border-white/10 bg-slate-950/60 px-4 py-3 text-sm text-slate-100 placeholder:text-slate-400 focus:border-cyan-400 focus:outline-none"
              />
              <button
                type="button"
                disabled={isSending}
                onClick={() => void handleSend()}
                className="rounded-full bg-gradient-to-r from-cyan-400 to-blue-500 px-4 py-3 text-sm font-bold text-slate-950 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSending ? "Sending..." : "Send"}
              </button>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}

export default function WorkspacePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-950" />}>
      <WorkspacePageContent />
    </Suspense>
  );
}
