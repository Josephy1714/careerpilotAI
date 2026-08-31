import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "CareerPilotAI | AI CV, Resume & Cover Letter Optimizer",
  description:
    "CareerPilotAI helps professionals create stronger CVs, refine resumes, generate cover letters, and match their profile to opportunities with AI-powered insight.",
  openGraph: {
    title: "CareerPilotAI | AI CV, Resume & Cover Letter Optimizer",
    description:
      "Create stronger applications, improve your resume, and match your profile to the right jobs with AI-powered guidance.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-slate-950 text-slate-100">{children}</body>
    </html>
  );
}
