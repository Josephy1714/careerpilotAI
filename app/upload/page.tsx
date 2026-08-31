const tools = [
  {
    title: "Create a CV",
    subtitle: "Build a polished professional CV from scratch",
    description: "Start with your profile and let AI shape a clean, recruiter-ready document for your target role.",
    href: "/create-cv",
    icon: "✨",
    accent: "from-cyan-400 to-blue-500",
  },
  {
    title: "Improve your CV",
    subtitle: "Upgrade an existing document",
    description: "Upload your current CV, identify gaps, and produce a stronger version tailored to your goals.",
    href: "/improve-cv",
    icon: "📄",
    accent: "from-violet-500 to-indigo-500",
  },
  {
    title: "Tailor for a job",
    subtitle: "Match your profile against a role",
    description: "Paste a job description and uncover the exact gaps, keywords, and improvements that will boost your chances.",
    href: "/job-match",
    icon: "🎯",
    accent: "from-emerald-400 to-teal-500",
  },
  {
    title: "Generate a cover letter",
    subtitle: "Write compelling applications fast",
    description: "Create a personal, role-specific cover letter that sounds polished, confident, and recruiter relevant.",
    href: "/workspace",
    icon: "✉️",
    accent: "from-amber-400 to-orange-500",
  },
];

export default function UploadPage() {
  return (
    <main className="min-h-screen bg-slate-950 px-6 py-16 text-slate-100">
      <div className="mx-auto max-w-6xl">
        <div className="mb-10 text-center">
          <div className="mb-5 inline-flex items-center rounded-full border border-cyan-400/30 bg-cyan-400/10 px-4 py-2 text-sm font-medium text-cyan-200">
            Start your next application with AI
          </div>
          <h1 className="text-4xl font-black tracking-tight text-white md:text-6xl">
            Choose the workflow that fits your move.
          </h1>
          <p className="mx-auto mt-5 max-w-3xl text-lg text-slate-300">
            Whether you need a brand-new CV, a stronger resume, a better cover letter, or a role-specific match, CareerPilotAI turns your experience into a sharper application.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          {tools.map((tool) => (
            <a
              key={tool.title}
              href={tool.href}
              className="group rounded-[1.75rem] border border-white/10 bg-slate-900/80 p-6 shadow-lg shadow-slate-950/20 transition hover:-translate-y-1 hover:border-cyan-400/40"
            >
              <div className={`mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${tool.accent} text-xl shadow-lg`}>
                {tool.icon}
              </div>
              <p className="text-sm uppercase tracking-[0.18em] text-slate-400">{tool.subtitle}</p>
              <h2 className="mt-4 text-2xl font-bold text-white">{tool.title}</h2>
              <p className="mt-3 text-base leading-7 text-slate-300">{tool.description}</p>
              <div className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-cyan-300">
                Continue <span aria-hidden="true">→</span>
              </div>
            </a>
          ))}
        </div>

        <div className="mt-16 rounded-[2rem] border border-white/10 bg-slate-900/70 p-8 md:p-10">
          <div className="grid gap-8 md:grid-cols-3">
            <div>
              <p className="text-sm uppercase tracking-[0.2em] text-cyan-300">CVs</p>
              <p className="mt-3 text-xl font-semibold text-white">Professional, ATS-friendly, targeted for the job you want.</p>
            </div>
            <div>
              <p className="text-sm uppercase tracking-[0.2em] text-cyan-300">Resumes</p>
              <p className="mt-3 text-xl font-semibold text-white">Clear storytelling, stronger impact, and cleaner structure.</p>
            </div>
            <div>
              <p className="text-sm uppercase tracking-[0.2em] text-cyan-300">Cover letters</p>
              <p className="mt-3 text-xl font-semibold text-white">Persuasive, tailored, and written to support each application.</p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}