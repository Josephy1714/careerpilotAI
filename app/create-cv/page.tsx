"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function CreateCVPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [aboutYou, setAboutYou] = useState("");
  const [extraNotes, setExtraNotes] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleContinue = () => {
    const newErrors: Record<string, string> = {};

    if (!fullName.trim()) newErrors.fullName = "Full name is required";
    if (!email.trim()) newErrors.email = "Email is required";
    if (!email.includes("@")) newErrors.email = "Please enter a valid email";
    if (!phone.trim()) newErrors.phone = "Phone number is required";
    if (!aboutYou.trim()) newErrors.aboutYou = "Tell us about yourself";

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    const payload = {
      source: "create-cv",
      fullName: fullName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      aboutYou: aboutYou.trim(),
      extraNotes: extraNotes.trim(),
      createdAt: new Date().toISOString(),
    };

    sessionStorage.setItem("careerpilotai:create-cv-context", JSON.stringify(payload));
    router.push("/workspace?source=create-cv");
  };

  return (
    <main className="min-h-screen bg-slate-950 px-4 py-10 text-slate-100 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl">
        <div className="rounded-[2rem] border border-white/10 bg-slate-900/75 p-5 shadow-[0_0_0_1px_rgba(34,211,238,0.08)] backdrop-blur-sm sm:p-8 lg:p-10">
          <div className="mb-8 text-center">
            <div className="mb-4 inline-flex items-center rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3 py-1.5 text-xs font-medium uppercase tracking-[0.2em] text-cyan-200">
              AI onboarding
            </div>
            <h1 className="text-3xl font-black tracking-tight text-white sm:text-4xl lg:text-5xl">
              Let&apos;s build your application.
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-base text-slate-300 sm:text-lg">
              Tell CareerPilotAI about yourself in your own words. You don&apos;t need to know how to structure a CV — we&apos;ll figure that out with you.
            </p>
          </div>

          <div className="space-y-6">
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              <div>
                <label htmlFor="full-name" className="mb-2 block text-sm font-semibold text-white">
                  Full Name *
                </label>
                <input
                  id="full-name"
                  type="text"
                  value={fullName}
                  onChange={(event) => {
                    setFullName(event.target.value);
                    if (errors.fullName) setErrors({ ...errors, fullName: "" });
                  }}
                  placeholder="John Doe"
                  className={`w-full rounded-[1rem] border bg-slate-950/80 p-3 text-base text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                    errors.fullName
                      ? "border-red-500/50 focus:border-red-500 focus:ring-red-500/20"
                      : "border-cyan-400/20 focus:border-cyan-400 focus:ring-cyan-500/20"
                  }`}
                />
                {errors.fullName && <p className="mt-1 text-sm text-red-400">{errors.fullName}</p>}
              </div>

              <div>
                <label htmlFor="email" className="mb-2 block text-sm font-semibold text-white">
                  Email *
                </label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    if (errors.email) setErrors({ ...errors, email: "" });
                  }}
                  placeholder="john@example.com"
                  className={`w-full rounded-[1rem] border bg-slate-950/80 p-3 text-base text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                    errors.email
                      ? "border-red-500/50 focus:border-red-500 focus:ring-red-500/20"
                      : "border-cyan-400/20 focus:border-cyan-400 focus:ring-cyan-500/20"
                  }`}
                />
                {errors.email && <p className="mt-1 text-sm text-red-400">{errors.email}</p>}
              </div>

              <div>
                <label htmlFor="phone" className="mb-2 block text-sm font-semibold text-white">
                  Phone *
                </label>
                <input
                  id="phone"
                  type="tel"
                  value={phone}
                  onChange={(event) => {
                    setPhone(event.target.value);
                    if (errors.phone) setErrors({ ...errors, phone: "" });
                  }}
                  placeholder="+1 (555) 123-4567"
                  className={`w-full rounded-[1rem] border bg-slate-950/80 p-3 text-base text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                    errors.phone
                      ? "border-red-500/50 focus:border-red-500 focus:ring-red-500/20"
                      : "border-cyan-400/20 focus:border-cyan-400 focus:ring-cyan-500/20"
                  }`}
                />
                {errors.phone && <p className="mt-1 text-sm text-red-400">{errors.phone}</p>}
              </div>
            </div>

            <div>
              <label htmlFor="about-you" className="mb-2 block text-lg font-semibold text-white">
                Tell us about yourself *
              </label>
              <textarea
                id="about-you"
                value={aboutYou}
                onChange={(event) => {
                  setAboutYou(event.target.value);
                  if (errors.aboutYou) setErrors({ ...errors, aboutYou: "" });
                }}
                placeholder="I recently completed my Bachelor&apos;s in Business Administration with a focus on marketing. I worked as a customer support specialist for 2 years, where I helped customers resolve technical issues, improved response times, and coordinated with the operations team to streamline our service flow. I also led a small project that reduced repeat inquiries by 18%. I&apos;m looking for a role where I can combine communication, problem-solving, and data-driven decision making."
                className={`h-72 w-full resize-none rounded-[1.5rem] border bg-slate-950/80 p-4 text-base leading-7 text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                  errors.aboutYou
                    ? "border-red-500/50 focus:border-red-500 focus:ring-red-500/20"
                    : "border-cyan-400/20 focus:border-cyan-400 focus:ring-cyan-500/20"
                }`}
              />
              {errors.aboutYou && <p className="mt-1 text-sm text-red-400">{errors.aboutYou}</p>}
            </div>

            <div>
              <label htmlFor="extra-notes" className="mb-2 block text-sm font-medium text-slate-300">
                Anything else you&apos;d like us to know?
              </label>
              <textarea
                id="extra-notes"
                value={extraNotes}
                onChange={(event) => setExtraNotes(event.target.value)}
                placeholder="Optional: I&apos;m aiming for a marketing role, I have internship experience in sales, and I&apos;m open to opportunities in Nairobi and remote roles."
                className="h-28 w-full resize-none rounded-[1.25rem] border border-white/10 bg-slate-950/80 p-4 text-base text-slate-100 placeholder:text-slate-400 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-500/20"
              />
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={handleContinue}
                className="inline-flex items-center justify-center rounded-full bg-cyan-400 px-6 py-3 text-base font-bold text-slate-950 transition hover:bg-cyan-300 focus:outline-none focus:ring-2 focus:ring-cyan-500/40"
              >
                Continue
              </button>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}