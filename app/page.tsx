'use client';

import { usePathname } from "next/navigation";
import { useState } from "react";

const navLinks = [
  { label: "How It Works", href: "#process" },
  { label: "Features", href: "#features" },
];

const productLinks = [
  { label: "Create CV", href: "/create-cv" },
  { label: "Improve CV", href: "/improve-cv" },
  { label: "Job Match", href: "/job-match" },
];

const comingSoonLinks = [
  { label: "Interview Prep", tag: "Coming soon" },
  { label: "Application Tracker", tag: "Coming soon" },
];

const features = [
  {
    title: "Resume & CV Builder",
    description:
      "Create professional resumes and CVs from your career information, with a cleaner structure and stronger positioning for the roles you want.",
    icon: "📄",
  },
  {
    title: "Cover Letter Generator",
    description:
      "Create tailored cover letters for the specific role you're applying for, helping your story feel relevant, confident, and polished.",
    icon: "✉️",
  },
  {
    title: "CV & Resume Improvement",
    description:
      "Analyze an existing application and identify the areas that can be strengthened to make your experience more compelling to recruiters.",
    icon: "🧾",
  },
  {
    title: "Job Match",
    description:
      "Compare your application against a job description to see where your profile aligns and what needs to be improved.",
    icon: "🎯",
  },
  {
    title: "Application Tailoring",
    description:
      "Adapt your resume, CV, and cover letter for each opportunity so your application feels more targeted and relevant.",
    icon: "📊",
  },
  {
    title: "Interview Preparation",
    description:
      "Practice interview responses, prepare for common questions, and build confidence before the next conversation. Coming soon.",
    icon: "💬",
  },
  {
    title: "Application Tracking",
    description:
      "Keep track of jobs you have saved, applied to, interviewed for, or received offers from. Coming soon.",
    icon: "🗂️",
  },
];

const steps = [
  {
    title: "Build or upload your application",
    description: "Start with a CV, resume, or existing application and shape your story around the roles you want.",
  },
  {
    title: "Tailor it to the opportunity",
    description: "Align your experience, wording, and value proposition to the specific job you are targeting.",
  },
  {
    title: "Apply with confidence",
    description: "Create a stronger application and move forward knowing your materials are better aligned to the opportunity.",
  },
  {
    title: "Prepare for the interview",
    description: "Use AI guidance to get ready for the next step in your job search journey. Coming soon.",
  },
];

export default function Home() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <main className="min-h-screen overflow-x-hidden bg-slate-950 text-slate-100">
      <div className="mx-auto max-w-7xl px-4 pb-16 pt-5 sm:px-6 lg:px-8">
        <header className="sticky top-4 z-50 mb-8 sm:mb-12">
          <div className="rounded-[1.5rem] border border-white/10 bg-slate-950/75 px-3 py-3 shadow-lg shadow-slate-950/40 backdrop-blur-xl sm:px-5">
            <div className="flex items-center justify-between gap-3">
              <a href="/" className="flex items-center gap-3 rounded-full transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-cyan-400 to-blue-600 text-lg font-bold text-white shadow-lg shadow-cyan-500/30">
                  C
                </div>
                <div className="min-w-0">
                  <span className="block text-base font-semibold tracking-tight text-white sm:text-lg">
                    CareerPilot
                  </span>
                  <span className="block text-base font-semibold tracking-tight text-cyan-400 sm:text-lg">
                    AI
                  </span>
                </div>
              </a>

              <nav className="hidden items-center gap-2 md:flex" aria-label="Main navigation">
                {productLinks.map((link) => {
                  const isActive = pathname === link.href;

                  return (
                    <a
                      key={link.label}
                      href={link.href}
                      className={`rounded-full px-3 py-2 text-sm font-medium transition-all duration-200 ${
                        isActive
                          ? "bg-white/8 text-white ring-1 ring-inset ring-cyan-400/40"
                          : "text-slate-300 hover:bg-white/5 hover:text-white"
                      } focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950`}
                    >
                      {link.label}
                    </a>
                  );
                })}

                <div className="mx-1 h-6 w-px bg-white/10" aria-hidden="true" />

                {navLinks.map((link) => (
                  <a
                    key={link.label}
                    href={link.href}
                    className="rounded-full px-3 py-2 text-sm font-medium text-slate-300 transition-all duration-200 hover:bg-white/5 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
                  >
                    {link.label}
                  </a>
                ))}

                {comingSoonLinks.map((link) => (
                  <span
                    key={link.label}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/3 px-2.5 py-1.5 text-[11px] font-medium text-slate-400"
                    aria-label={`${link.label} coming soon`}
                    title={`${link.label} coming soon`}
                  >
                    <span aria-hidden="true">🔒</span>
                    <span>{link.label}</span>
                    <span className="text-[10px] uppercase tracking-[0.12em] text-slate-500">{link.tag}</span>
                  </span>
                ))}
              </nav>

              <div className="hidden items-center md:flex">
                <a
                  href="/create-cv"
                  className="inline-flex items-center justify-center rounded-full bg-cyan-400 px-5 py-2.5 text-sm font-semibold text-slate-950 shadow-lg shadow-cyan-500/30 transition duration-200 hover:-translate-y-0.5 hover:bg-cyan-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
                >
                  Create My CV
                </a>
              </div>

              <button
                type="button"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-white/5 text-slate-100 transition hover:border-cyan-300/60 hover:text-cyan-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 md:hidden"
                aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
                aria-expanded={mobileMenuOpen}
                aria-controls="mobile-menu"
                onClick={() => setMobileMenuOpen((open) => !open)}
              >
                <span className="sr-only">Toggle menu</span>
                <div className="flex flex-col gap-1.5">
                  <span
                    className={`block h-0.5 w-5 rounded-full bg-current transition-all duration-200 ${
                      mobileMenuOpen ? "translate-y-2 rotate-45" : ""
                    }`}
                  />
                  <span
                    className={`block h-0.5 w-5 rounded-full bg-current transition-all duration-200 ${
                      mobileMenuOpen ? "opacity-0" : "opacity-100"
                    }`}
                  />
                  <span
                    className={`block h-0.5 w-5 rounded-full bg-current transition-all duration-200 ${
                      mobileMenuOpen ? "-translate-y-2 -rotate-45" : ""
                    }`}
                  />
                </div>
              </button>
            </div>

            <div
              id="mobile-menu"
              className={`overflow-hidden transition-all duration-200 ease-out md:hidden ${
                mobileMenuOpen ? "mt-4 max-h-80 opacity-100" : "max-h-0 opacity-0"
              }`}
            >
              <nav className="space-y-1 border-t border-white/10 pt-3" aria-label="Mobile navigation">
                {productLinks.map((link) => {
                  const isActive = pathname === link.href;

                  return (
                    <a
                      key={link.label}
                      href={link.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`flex items-center justify-between rounded-2xl px-3 py-2.5 text-sm font-medium transition ${
                        isActive
                          ? "bg-cyan-400/10 text-cyan-200 ring-1 ring-inset ring-cyan-400/40"
                          : "text-slate-200 hover:bg-white/5 hover:text-white"
                      }`}
                    >
                      {link.label}
                    </a>
                  );
                })}

                {navLinks.map((link) => (
                  <a
                    key={link.label}
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-between rounded-2xl px-3 py-2.5 text-sm font-medium text-slate-200 transition hover:bg-white/5 hover:text-white"
                  >
                    {link.label}
                  </a>
                ))}

                {comingSoonLinks.map((link) => (
                  <div
                    key={link.label}
                    className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/3 px-3 py-2.5 text-sm font-medium text-slate-400"
                    aria-label={`${link.label} coming soon`}
                    title={`${link.label} coming soon`}
                  >
                    <span className="flex items-center gap-2">
                      <span aria-hidden="true">🔒</span>
                      <span>{link.label}</span>
                    </span>
                    <span className="text-[10px] uppercase tracking-[0.12em] text-slate-500">{link.tag}</span>
                  </div>
                ))}

                <a
                  href="/create-cv"
                  onClick={() => setMobileMenuOpen(false)}
                  className="mt-3 inline-flex w-full items-center justify-center rounded-full bg-cyan-400 px-5 py-3 text-sm font-semibold text-slate-950 shadow-lg shadow-cyan-500/30 transition hover:bg-cyan-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
                >
                  Create My CV
                </a>
              </nav>
            </div>
          </div>
        </header>

        <section className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-[radial-gradient(circle_at_top,_rgba(34,211,238,0.22),_transparent_25%),linear-gradient(135deg,#020817_0%,#0f172a_35%,#111827_100%)] px-4 py-8 shadow-2xl shadow-cyan-950/30 sm:px-6 md:px-8 lg:px-12 lg:py-16">
          <div className="grid items-center gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:gap-12">
            <div className="min-w-0">
              <div className="mb-5 inline-flex max-w-full items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3 py-2 text-xs font-medium text-cyan-200 sm:text-sm">
                AI career growth platform
              </div>

              <h1 className="max-w-xl text-4xl font-black leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">
                Your AI Career Copilot for stronger job applications.
              </h1>

              <p className="mt-5 max-w-xl text-base leading-7 text-slate-300 sm:text-lg sm:leading-8">
                CareerPilotAI helps professionals create stronger applications, tailor them to the right jobs, and improve their chances with AI-powered guidance across the job-search journey.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <a
                  href="/upload"
                  className="inline-flex w-full items-center justify-center rounded-full bg-cyan-400 px-6 py-3.5 text-base font-semibold text-slate-950 shadow-lg shadow-cyan-500/30 transition duration-200 hover:-translate-y-0.5 hover:bg-cyan-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:w-auto"
                >
                  Analyze My CV
                </a>
                <a
                  href="#features"
                  className="inline-flex w-full items-center justify-center rounded-full border border-white/15 bg-white/5 px-6 py-3.5 text-base font-semibold text-white transition duration-200 hover:border-cyan-300 hover:text-cyan-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 motion-reduce:transition-none sm:w-auto"
                >
                  Explore the journey
                </a>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-3 text-xs text-slate-300 sm:gap-6 sm:text-sm">
                <span>CVs</span>
                <span className="h-1 w-1 rounded-full bg-slate-500" />
                <span>Resumes</span>
                <span className="h-1 w-1 rounded-full bg-slate-500" />
                <span>Cover letters</span>
              </div>
            </div>

            <div className="relative min-w-0">
              <div className="mx-auto max-w-md rounded-[2rem] border border-cyan-400/20 bg-slate-900/80 p-6 shadow-2xl backdrop-blur-xl sm:p-8">
                <p className="text-xs uppercase tracking-[0.2em] text-cyan-300">Your workspace</p>
                <h3 className="mt-4 text-2xl font-bold text-white sm:text-3xl">One place for the document you are building.</h3>
                <div className="mt-8 space-y-4 text-sm text-slate-300">
                  <div className="flex gap-3"><span className="text-cyan-300">01</span><span>Upload a PDF or DOCX, or share your experience from scratch.</span></div>
                  <div className="flex gap-3"><span className="text-cyan-300">02</span><span>AI reads the content and returns an editable analysis.</span></div>
                  <div className="flex gap-3"><span className="text-cyan-300">03</span><span>Export the finished document as PDF or DOCX.</span></div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="features" className="mt-20">
          <div className="mb-10 text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-cyan-300 sm:text-sm">
              Everything you need to apply smarter
            </p>
            <h2 className="mt-4 text-3xl font-bold text-white sm:text-4xl">
              Built for modern job search and career growth.
            </h2>
          </div>

          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="group rounded-3xl border border-white/10 bg-slate-900/80 p-5 shadow-lg shadow-slate-950/20 transition duration-200 hover:-translate-y-1 hover:border-cyan-400/35 motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:p-7"
              >
                <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-cyan-400/10 text-2xl shadow-inner shadow-cyan-500/20">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold text-white">{feature.title}</h3>
                <p className="mt-3 text-base leading-7 text-slate-300">{feature.description}</p>
              </div>
            ))}
          </div>
        </section>

        <section
          id="process"
          className="mt-20 rounded-[2rem] border border-white/10 bg-slate-900/70 p-5 sm:p-8 md:p-12"
        >
          <div className="mb-8 text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-cyan-300 sm:text-sm">
              How it works
            </p>
            <h2 className="mt-4 text-3xl font-bold text-white sm:text-4xl">
              A smarter path from application to opportunity.
            </h2>
          </div>

          <div className="grid gap-4 lg:grid-cols-4">
            {steps.map((step, index) => (
              <div key={step.title} className="rounded-3xl border border-white/10 bg-white/5 p-5 sm:p-6">
                <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-cyan-400/15 text-lg font-bold text-cyan-300">
                  0{index + 1}
                </div>
                <h3 className="text-xl font-bold text-white">{step.title}</h3>
                <p className="mt-3 text-base leading-7 text-slate-300">{step.description}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-20 text-center">
          <div className="rounded-[2rem] border border-cyan-400/20 bg-gradient-to-r from-cyan-500/10 via-sky-500/10 to-blue-500/10 p-7 shadow-2xl shadow-cyan-950/10 sm:p-10 md:p-14">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-cyan-300 sm:text-sm">
              Ready to stand out?
            </p>
            <h2 className="mt-4 text-3xl font-bold text-white sm:text-4xl lg:text-5xl">
              Start building a stronger application for your next opportunity.
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-slate-300 sm:text-lg">
              Create a stronger CV, improve your resume, and tailor your materials for the roles you want with AI guidance designed to support your job-search journey.
            </p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <a
                href="/create-cv"
                className="inline-flex w-full items-center justify-center rounded-full bg-cyan-400 px-7 py-3.5 text-base font-semibold text-slate-950 shadow-lg shadow-cyan-500/30 transition duration-200 hover:-translate-y-0.5 hover:bg-cyan-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:w-auto"
              >
                Create My CV
              </a>
              <a
                href="/upload"
                className="inline-flex w-full items-center justify-center rounded-full border border-white/15 bg-white/5 px-7 py-3.5 text-base font-semibold text-white transition duration-200 hover:-translate-y-0.5 hover:border-cyan-300 hover:text-cyan-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:w-auto"
              >
                Analyze My CV
              </a>
            </div>
          </div>
        </section>

        <footer className="mt-20 border-t border-white/10 pt-10">
          <div className="grid gap-8 md:grid-cols-[1.5fr_1fr_1fr_1fr]">
            <div>
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-cyan-400 to-blue-600 text-lg font-bold text-white shadow-lg shadow-cyan-500/20">
                  C
                </div>
                <div>
                  <div className="text-lg font-semibold text-white">CareerPilotAI</div>
                </div>
              </div>
              <p className="mt-4 max-w-xs text-sm leading-6 text-slate-400">
                AI-powered tools for building stronger applications, improving resumes, and landing more interviews.
              </p>
            </div>

            <div>
              <h3 className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-300">Product</h3>
              <ul className="mt-4 space-y-3 text-sm text-slate-400">
                <li><a href="/create-cv" className="transition hover:text-white">Create CV</a></li>
                <li><a href="/upload" className="transition hover:text-white">Analyze CV</a></li>
                <li><a href="/job-match" className="transition hover:text-white">Job Match</a></li>
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-300">Company</h3>
              <ul className="mt-4 space-y-3 text-sm text-slate-400">
                <li><a href="#features" className="transition hover:text-white">Features</a></li>
                <li><a href="#process" className="transition hover:text-white">How it works</a></li>
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-300">Resources</h3>
              <ul className="mt-4 space-y-3 text-sm text-slate-400">
                <li><a href="/workspace" className="transition hover:text-white">Workspace</a></li>
                <li><a href="/upload" className="transition hover:text-white">Resume tools</a></li>
                <li><a href="/job-match" className="transition hover:text-white">Role fit</a></li>
              </ul>
            </div>
          </div>

          <div className="mt-10 flex flex-col gap-3 border-t border-white/10 pt-6 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between">
            <p>© 2026 CareerPilotAI. All rights reserved.</p>
            <div className="flex items-center gap-4">
              <a href="/upload" className="transition hover:text-slate-300">Upload</a>
              <a href="/create-cv" className="transition hover:text-slate-300">Create CV</a>
              <a href="/job-match" className="transition hover:text-slate-300">Job Match</a>
            </div>
          </div>
        </footer>
      </div>
    </main>
  );
}