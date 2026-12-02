import Link from "next/link";
import {
  ArrowRight,
  FileText,
  Globe,
  Sparkles,
  Share2,
  Smartphone,
  Download,
  UserCheck,
  ShieldCheck,
  CheckCircle2,
  Briefcase,
  GraduationCap,
  Award,
  ExternalLink,
  Mail,
  Zap,
} from "lucide-react";

const features = [
  {
    icon: Zap,
    title: "Done-For-You Setup",
    description:
      "Send us your PDF or Word CV and get a live, custom-designed portfolio page within 24 hours—zero coding or design work needed.",
    color: "blue",
  },
  {
    icon: Globe,
    title: "Custom Shareable Link",
    description:
      "Get your own clean personal URL (e.g., mycv.com/your-name) ready to paste into LinkedIn bios, job portals, and WhatsApp.",
    color: "violet",
  },
  {
    icon: Smartphone,
    title: "Mobile-First Design",
    description:
      "Recruiters often open links on their phones. Your portfolio adapts cleanly to any screen without awkward PDF zooming.",
    color: "emerald",
  },
  {
    icon: Sparkles,
    title: "Interactive Highlights",
    description:
      "Showcase clickable project links, live demos, certificates, and work samples that static paper resumes simply cannot hold.",
    color: "amber",
  },
  {
    icon: Download,
    title: "One-Click PDF Download",
    description:
      "Keep a clean, printable version of your original CV attached right on your page for recruiters who still want a file.",
    color: "rose",
  },
  {
    icon: UserCheck,
    title: "Hassle-Free Updates",
    description:
      "Landed a new role or earned a certification? Just message us your update and we will keep your live page current.",
    color: "cyan",
  },
];

const colorStyles = {
  blue: "bg-blue-50 text-blue-700 ring-blue-100",
  violet: "bg-violet-50 text-violet-700 ring-violet-100",
  emerald: "bg-emerald-50 text-emerald-700 ring-emerald-100",
  amber: "bg-amber-50 text-amber-700 ring-amber-100",
  rose: "bg-rose-50 text-rose-700 ring-rose-100",
  cyan: "bg-cyan-50 text-cyan-700 ring-cyan-100",
};

function SectionLabel({ children }) {
  return (
    <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-3 py-1.5 text-xs font-semibold tracking-wide text-blue-700">
      <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
      {children}
    </div>
  );
}

function PortfolioPreview() {
  return (
    <div className="relative mx-auto w-full max-w-[560px]">
      <div className="absolute -inset-6 rounded-[2rem] bg-blue-200/30 blur-3xl" />

      <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl shadow-slate-900/10">
        {/* Browser header */}
        <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50 px-5 py-3">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
          </div>
          <div className="rounded-md border border-slate-200/80 bg-white px-3 py-0.5 text-[10px] font-medium text-slate-500">
            mycv.com/tanvir-ahmed
          </div>
          <span className="w-8" />
        </div>

        <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[165px_1fr]">
          {/* Profile Sidebar */}
          <div className="min-h-[340px] border-r border-slate-100 bg-slate-50/80 p-4">
            <div className="mb-4 flex flex-col items-center text-center">
              <div className="mb-2.5 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 to-indigo-700 text-base font-bold text-white shadow-sm">
                TA
              </div>
              <h4 className="text-xs font-bold text-slate-900">Tanvir Ahmed</h4>
              <p className="mt-0.5 text-[10px] font-medium text-blue-600">
                Full-Stack Developer
              </p>
            </div>

            <div className="mb-5 flex justify-center gap-1.5">
              <span className="inline-flex items-center gap-1 rounded-md bg-blue-600 px-2.5 py-1 text-[9px] font-semibold text-white">
                <Mail size={10} />
                Hire Me
              </span>
              <span className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-[9px] font-semibold text-slate-600">
                <Download size={10} />
                PDF
              </span>
            </div>

            <p className="mb-2 text-[9px] font-bold uppercase tracking-wider text-slate-400">
              Core Skills
            </p>
            <div className="flex flex-wrap gap-1">
              {["Next.js", "React", "Node.js", "Tailwind", "MongoDB"].map(
                (skill) => (
                  <span
                    key={skill}
                    className="rounded bg-white px-1.5 py-0.5 text-[9px] font-medium text-slate-600 ring-1 ring-slate-200/80"
                  >
                    {skill}
                  </span>
                )
              )}
            </div>
          </div>

          {/* Portfolio Main Content */}
          <div className="p-4 sm:p-5">
            <div className="mb-4">
              <p className="text-[9px] font-bold uppercase tracking-wider text-blue-600">
                About
              </p>
              <p className="mt-1 text-[10px] leading-relaxed text-slate-500">
                Results-driven software engineer with 4+ years building scalable
                web applications and modern digital products.
              </p>
            </div>

            <div className="mb-4">
              <p className="mb-2 text-[9px] font-bold uppercase tracking-wider text-slate-400">
                Experience
              </p>
              <div className="space-y-2">
                {[
                  {
                    role: "Senior Frontend Engineer",
                    company: "TechNova Solutions",
                    period: "2024 – Present",
                  },
                  {
                    role: "Web Developer",
                    company: "PixelCraft Studio",
                    period: "2022 – 2024",
                  },
                ].map((job) => (
                  <div
                    key={job.role}
                    className="rounded-xl border border-slate-100 bg-white p-2.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold text-slate-800">
                        {job.role}
                      </span>
                      <span className="text-[8px] font-medium text-slate-400">
                        {job.period}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[9px] text-slate-500">
                      {job.company}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-slate-100 p-3">
              <div className="mb-2 flex items-center justify-between">
                <p className="text-[10px] font-semibold text-slate-800">
                  Featured Projects
                </p>
                <span className="text-[9px] text-blue-600">Live Links</span>
              </div>

              {[
                "E-Commerce Analytics Dashboard",
                "Real-Time Booking Platform",
              ].map((project) => (
                <div
                  key={project}
                  className="flex items-center gap-2 border-t border-slate-50 py-1.5"
                >
                  <CheckCircle2
                    size={11}
                    className="shrink-0 text-emerald-500"
                  />
                  <span className="text-[9px] text-slate-600">{project}</span>
                  <ExternalLink
                    size={10}
                    className="ml-auto shrink-0 text-slate-400"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Floating indicator */}
      <div className="absolute -bottom-5 -left-4 hidden items-center gap-3 rounded-xl border border-slate-100 bg-white p-3 shadow-xl sm:flex">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
          <ShieldCheck size={19} />
        </div>
        <div>
          <p className="text-xs font-bold text-slate-800">Live in 24 Hours</p>
          <p className="text-[10px] text-slate-400">
            Zero coding or hosting hassle
          </p>
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <div className="min-h-screen overflow-hidden bg-white text-slate-900">
      {/* HERO */}
      <main>
        <section className="relative isolate">
          <div className="pointer-events-none absolute inset-0 -z-10">
            <div className="absolute -right-40 -top-32 h-[500px] w-[500px] rounded-full bg-blue-100/50 blur-3xl" />
            <div className="absolute -left-40 bottom-0 h-[400px] w-[400px] rounded-full bg-indigo-50 blur-3xl" />
          </div>

          <div className="mx-auto grid max-w-7xl items-center gap-16 px-5 py-10 sm:px-8 sm:py-18 lg:grid-cols-[1fr_1.05fr] lg:gap-10">
            <div>
              <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white/80 px-3.5 py-2 text-xs font-semibold text-blue-700 shadow-sm">
                <span className="h-2 w-2 rounded-full bg-blue-600" />
                Your CV, transformed into a live web portfolio
              </div>

              <h1 className="max-w-2xl text-4xl font-extrabold leading-[1.13] tracking-tight text-slate-950 sm:text-5xl lg:text-[3.7rem]">
                Turn your CV into a
                <span className="mt-2 block text-blue-700">
                  shareable website.
                </span>
              </h1>

              <p className="mt-7 max-w-xl text-base leading-8 text-slate-500 sm:text-lg">
                Stop sending static PDF files that get lost in inboxes. Send us
                your resume and we will build, host, and publish your custom
                online portfolio page—zero technical hassle.
              </p>

              <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                <Link
                  href="/submit"
                  className="group inline-flex items-center justify-center gap-3 rounded-xl bg-blue-700 px-6 py-4 text-sm font-bold text-white shadow-lg shadow-blue-700/20 transition hover:-translate-y-0.5 hover:bg-blue-800"
                >
                  Submit Your CV
                  <ArrowRight
                    size={17}
                    className="transition-transform group-hover:translate-x-1"
                  />
                </Link>

                <Link
                  href="#examples"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-4 text-sm font-bold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
                >
                  View Sample Portfolios
                </Link>
              </div>

              <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs font-medium text-slate-400">
                <span className="flex items-center gap-2">
                  <CheckCircle2 size={15} className="text-emerald-500" />
                  Custom link ready to share
                </span>
                <span className="flex items-center gap-2">
                  <CheckCircle2 size={15} className="text-emerald-500" />
                  Hosting & setup handled for you
                </span>
              </div>
            </div>

            <div className="px-2 py-4 sm:px-5">
              <PortfolioPreview />
            </div>
          </div>
        </section>

        {/* VALUE STRIP */}
        <section className="border-y border-slate-100 bg-slate-50/70">
          <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-5 py-8 sm:px-8 md:grid-cols-4">
            {[
              { icon: FileText, label: "Send your PDF / Doc" },
              { icon: Sparkles, label: "Custom portfolio design" },
              { icon: Globe, label: "Hosted on your own link" },
              { icon: Share2, label: "Share anywhere instantly" },
            ].map((item) => (
              <div
                key={item.label}
                className="flex items-center justify-center gap-3"
              >
                <item.icon size={19} className="shrink-0 text-blue-700" />
                <span className="text-xs font-semibold text-slate-600 sm:text-sm">
                  {item.label}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* FEATURES */}
        <section id="features" className="scroll-mt-24 py-24 sm:py-28">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <div className="mx-auto mb-14 max-w-2xl text-center">
              <SectionLabel>Why go online</SectionLabel>

              <h2 className="text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
                More than a resume.
                <span className="block text-blue-700">
                  Your personal home on the web.
                </span>
              </h2>

              <p className="mt-5 text-sm leading-7 text-slate-500 sm:text-base">
                Stand out to employers and clients with a clean, fast-loading
                portfolio page that works everywhere.
              </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {features.map((feature) => (
                <div
                  key={feature.title}
                  className="group rounded-2xl border border-slate-200 bg-white p-7 transition duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-xl hover:shadow-slate-900/5"
                >
                  <div
                    className={`mb-6 flex h-12 w-12 items-center justify-center rounded-xl ring-1 ${colorStyles[feature.color]}`}
                  >
                    <feature.icon size={22} />
                  </div>

                  <h3 className="text-base font-bold text-slate-900">
                    {feature.title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-slate-500">
                    {feature.description}
                  </p>

                  <div className="mt-6 flex items-center gap-2 text-xs font-bold text-blue-700 opacity-0 transition group-hover:opacity-100">
                    Get started
                    <ArrowRight size={14} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section
          id="how-it-works"
          className="scroll-mt-24 overflow-hidden bg-slate-950 py-24 text-white"
        >
          <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 sm:px-8 lg:grid-cols-2">
            <div>
              <SectionLabel>Simple 3-step process</SectionLabel>

              <h2 className="text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">
                No website builders.
                <span className="block text-blue-400">
                  No coding or hosting stress.
                </span>
              </h2>

              <p className="mt-6 max-w-xl text-sm leading-8 text-slate-400 sm:text-base">
                Building a portfolio from scratch takes days of tweaking
                layouts, buying domains, and setting up hosting. With MY CV, you
                hand off your existing resume and we handle the rest.
              </p>

              <div className="mt-9 space-y-4">
                {[
                  "Upload your current CV (PDF, DOCX, or LinkedIn profile) and photo.",
                  "Pick a clean layout style tailored to your industry or role.",
                  "We build, optimize, and host your page on a custom shareable URL.",
                  "Share one link across job applications, email signatures, and social bios.",
                ].map((item) => (
                  <div key={item} className="flex items-start gap-3">
                    <CheckCircle2
                      size={18}
                      className="mt-0.5 shrink-0 text-blue-400"
                    />
                    <span className="text-sm leading-6 text-slate-300">
                      {item}
                    </span>
                  </div>
                ))}
              </div>

              <Link
                href="/submit"
                className="mt-10 inline-flex items-center gap-3 rounded-xl bg-white px-6 py-3.5 text-sm font-bold text-slate-950 transition hover:bg-blue-50"
              >
                Create My Portfolio Page
                <ArrowRight size={16} />
              </Link>
            </div>

            <div className="relative">
              <div className="absolute -inset-10 rounded-full bg-blue-600/20 blur-3xl" />

              <div className="relative rounded-2xl border border-white/10 bg-white/[0.05] p-6 sm:p-8">
                <div className="mb-7 flex items-center justify-between border-b border-white/10 pb-5">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/15 text-blue-400">
                      <Globe size={21} />
                    </div>
                    <div>
                      <p className="text-sm font-bold">From CV to Live Page</p>
                      <p className="mt-1 text-[10px] text-slate-500">
                        Complete done-for-you workflow
                      </p>
                    </div>
                  </div>
                  <span className="rounded-full bg-emerald-400/10 px-3 py-1 text-[10px] font-semibold text-emerald-400">
                    Ready in 24h
                  </span>
                </div>

                <div className="space-y-3">
                  {[
                    {
                      icon: FileText,
                      title: "1. Share your existing CV",
                      subtitle: "Send your PDF, Word file, and profile photo",
                    },
                    {
                      icon: Briefcase,
                      title: "2. We craft your portfolio",
                      subtitle:
                        "Structured experience, skills, projects & contact links",
                    },
                    {
                      icon: GraduationCap,
                      title: "3. Hosted on MY CV",
                      subtitle: "Fast, mobile-responsive page with SSL included",
                    },
                    {
                      icon: Award,
                      title: "4. Share your custom link",
                      subtitle:
                        "Stand out to recruiters with mycv.com/your-name",
                    },
                  ].map((item, index) => (
                    <div
                      key={item.title}
                      className="flex items-center gap-4 rounded-xl border border-white/[0.07] bg-white/[0.04] p-4"
                    >
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-500/10 text-blue-400">
                        <item.icon size={19} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-white">
                          {item.title}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {item.subtitle}
                        </p>
                      </div>
                      <span className="text-xs text-slate-600">
                        0{index + 1}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* FINAL CTA */}
        <section className="px-5 py-24 sm:px-8">
          <div className="mx-auto max-w-5xl rounded-3xl bg-blue-700 px-6 py-14 text-center text-white shadow-2xl shadow-blue-700/20 sm:px-12 sm:py-16">
            <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10">
              <FileText size={29} />
            </div>

            <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
              Ready to put your CV online?
            </h2>

            <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-blue-100 sm:text-base">
              Send us your resume today and get a clean, hosted portfolio page
              you can proudly share with any recruiter or client.
            </p>

            <Link
              href="/submit"
              className="mt-8 inline-flex items-center gap-3 rounded-xl bg-white px-7 py-4 text-sm font-bold text-blue-800 transition hover:bg-blue-50"
            >
              Turn My CV Into a Website
              <ArrowRight size={17} />
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}