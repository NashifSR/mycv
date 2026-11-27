
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  GraduationCap,
  Users,
  ClipboardCheck,
  FileText,
  BrainCircuit,
  Building2,
  ShieldCheck,
  LayoutDashboard,
  CheckCircle2,
  Menu,
  Layers3,
  ChartNoAxesCombined,
} from "lucide-react";

const features = [
  {
    icon: Users,
    title: "Student Management",
    description:
      "Keep student profiles, guardian details, admissions, and enrollment records organized in one place.",
    color: "blue",
  },
  {
    icon: Building2,
    title: "Institution Management",
    description:
      "Organize classes, batches, programmes, and institutional information with a structured workflow.",
    color: "violet",
  },
  {
    icon: ClipboardCheck,
    title: "Assessments & Exams",
    description:
      "Build structured assessments, manage question sets, and organize student examination activities.",
    color: "emerald",
  },
  {
    icon: BrainCircuit,
    title: "AI-Assisted Evaluation",
    description:
      "Explore AI-assisted written evaluation with instructor review and control over final results.",
    color: "amber",
  },
  {
    icon: FileText,
    title: "Academic Records",
    description:
      "Keep enrollment history, student progress, and important academic information accessible.",
    color: "rose",
  },
  {
    icon: ChartNoAxesCombined,
    title: "Institutional Insights",
    description:
      "Get a clearer overview of students, classes, batches, and institutional activity.",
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

function ProductPreview() {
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
          <span className="text-[10px] font-medium text-slate-400">
            LEARNDESK / DASHBOARD
          </span>
        </div>

        <div className="grid grid-cols-[130px_1fr] sm:grid-cols-[155px_1fr]">
          {/* Sidebar */}
          <div className="min-h-[340px] border-r border-slate-100 bg-slate-50/80 p-3 sm:p-4">
            <div className="mb-8 flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-900 text-white">
                <GraduationCap size={16} />
              </div>
              <span className="text-xs font-bold text-slate-800">
                LearnDesk
              </span>
            </div>

            <p className="mb-3 px-2 text-[9px] font-bold uppercase tracking-wider text-slate-400">
              Workspace
            </p>

            <div className="space-y-1">
              <div className="flex items-center gap-2 rounded-lg bg-blue-50 px-2 py-2 text-[10px] font-semibold text-blue-700">
                <LayoutDashboard size={13} />
                Dashboard
              </div>
              {[
                ["Students", Users],
                ["Classes", BookOpen],
                ["Admissions", FileText],
                ["Assessments", ClipboardCheck],
              ].map(([label, Icon]) => (
                <div
                  key={label}
                  className="flex items-center gap-2 rounded-lg px-2 py-2 text-[10px] text-slate-500"
                >
                  <Icon size={13} />
                  {label}
                </div>
              ))}
            </div>
          </div>

          {/* Dashboard content */}
          <div className="p-4 sm:p-5">
            <div className="mb-5 flex items-start justify-between">
              <div>
                <p className="text-[10px] text-slate-400">
                  INSTITUTION OVERVIEW
                </p>
                <h3 className="mt-1 text-sm font-bold text-slate-900 sm:text-base">
                  Welcome back
                </h3>
                <p className="mt-1 text-[10px] text-slate-400">
                  Here's an overview of your institution.
                </p>
              </div>
              <div className="h-8 w-8 rounded-full bg-blue-50" />
            </div>

            <div className="grid grid-cols-2 gap-2 sm:gap-3">
              {[
                { label: "Total Students", value: "248", icon: Users },
                { label: "Active Classes", value: "12", icon: BookOpen },
                { label: "Active Batches", value: "18", icon: Layers3 },
                { label: "Enrollments", value: "216", icon: GraduationCap },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-xl border border-slate-100 bg-white p-3"
                >
                  <div className="mb-3 flex items-center justify-between">
                    <span className="text-[9px] text-slate-400 sm:text-[10px]">
                      {item.label}
                    </span>
                    <item.icon size={14} className="text-blue-600" />
                  </div>
                  <p className="text-xl font-bold text-slate-900">
                    {item.value}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-3 rounded-xl border border-slate-100 p-3">
              <div className="mb-3 flex items-center justify-between">
                <p className="text-[10px] font-semibold text-slate-800">
                  Recent Activity
                </p>
                <span className="text-[9px] text-blue-600">
                  Overview
                </span>
              </div>

              {[
                "New student profile added",
                "A batch enrollment was updated",
                "Class information was modified",
              ].map((item, index) => (
                <div
                  key={item}
                  className="flex items-center gap-2 border-t border-slate-50 py-2"
                >
                  <CheckCircle2
                    size={12}
                    className="shrink-0 text-emerald-500"
                  />
                  <span className="text-[9px] text-slate-500 sm:text-[10px]">
                    {item}
                  </span>
                  <span className="ml-auto text-[8px] text-slate-300">
                    {index + 1}h
                  </span>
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
          <p className="text-xs font-bold text-slate-800">
            Organized records
          </p>
          <p className="text-[10px] text-slate-400">
            One connected workspace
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
                A connected workspace for education
              </div>

              <h1 className="max-w-2xl text-4xl font-extrabold leading-[1.13] tracking-tight text-slate-950 sm:text-5xl lg:text-[3.7rem]">
                Run your institution.
                <span className="mt-2 block text-blue-700">
                  Organize learning.
                </span>
              </h1>

              <p className="mt-7 max-w-xl text-base leading-8 text-slate-500 sm:text-lg">
                LearnDesk brings student management, admissions, classes,
                assessments, and academic records together in one organized
                platform.
              </p>

              <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                <Link
                  href="/dashboard"
                  className="group inline-flex items-center justify-center gap-3 rounded-xl bg-blue-700 px-6 py-4 text-sm font-bold text-white shadow-lg shadow-blue-700/20 transition hover:-translate-y-0.5 hover:bg-blue-800"
                >
                  Explore the Portal
                  <ArrowRight
                    size={17}
                    className="transition-transform group-hover:translate-x-1"
                  />
                </Link>

                <Link
                  href="/login"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-4 text-sm font-bold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
                >
                  Student / Instructor Login
                </Link>
              </div>

              <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs font-medium text-slate-400">
                <span className="flex items-center gap-2">
                  <CheckCircle2 size={15} className="text-emerald-500" />
                  Organized student records
                </span>
                <span className="flex items-center gap-2">
                  <CheckCircle2 size={15} className="text-emerald-500" />
                  Connected academic workflows
                </span>
              </div>
            </div>

            <div className="px-2 py-4 sm:px-5">
              <ProductPreview />
            </div>
          </div>
        </section>

        {/* VALUE STRIP */}
        <section className="border-y border-slate-100 bg-slate-50/70">
          <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-5 py-8 sm:px-8 md:grid-cols-4">
            {[
              { icon: Building2, label: "Institutional workspace" },
              { icon: Users, label: "Student records" },
              { icon: BookOpen, label: "Academic organization" },
              { icon: ClipboardCheck, label: "Assessment workflows" },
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
              <SectionLabel>Platform capabilities</SectionLabel>

              <h2 className="text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
                Everything organized.
                <span className="block text-blue-700">
                  One connected platform.
                </span>
              </h2>

              <p className="mt-5 text-sm leading-7 text-slate-500 sm:text-base">
                Bring everyday institutional operations and learning
                activities into a more structured digital workspace.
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
                    Explore platform
                    <ArrowRight size={14} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* PLATFORM */}
        <section
          id="platform"
          className="scroll-mt-24 overflow-hidden bg-slate-950 py-24 text-white"
        >
          <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 sm:px-8 lg:grid-cols-2">
            <div>
              <SectionLabel>Built around your workflow</SectionLabel>

              <h2 className="text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">
                Less scattered information.
                <span className="block text-blue-400">
                  More organized work.
                </span>
              </h2>

              <p className="mt-6 max-w-xl text-sm leading-8 text-slate-400 sm:text-base">
                From maintaining student information to managing classes and
                tracking enrollment history, LearnDesk is designed to make
                institutional work easier to organize and maintain.
              </p>

              <div className="mt-9 space-y-4">
                {[
                  "Keep student profiles separate from enrollment records.",
                  "Organize students through classes and batches.",
                  "Maintain a history of student enrollment changes.",
                  "Bring academic and assessment workflows together.",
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
                href="/dashboard"
                className="mt-10 inline-flex items-center gap-3 rounded-xl bg-white px-6 py-3.5 text-sm font-bold text-slate-950 transition hover:bg-blue-50"
              >
                Enter LearnDesk
                <ArrowRight size={16} />
              </Link>
            </div>

            <div className="relative">
              <div className="absolute -inset-10 rounded-full bg-blue-600/20 blur-3xl" />

              <div className="relative rounded-2xl border border-white/10 bg-white/[0.05] p-6 sm:p-8">
                <div className="mb-7 flex items-center justify-between border-b border-white/10 pb-5">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/15 text-blue-400">
                      <LayoutDashboard size={21} />
                    </div>
                    <div>
                      <p className="text-sm font-bold">Connected workspace</p>
                      <p className="mt-1 text-[10px] text-slate-500">
                        Institutional operations
                      </p>
                    </div>
                  </div>
                  <span className="rounded-full bg-emerald-400/10 px-3 py-1 text-[10px] font-semibold text-emerald-400">
                    Organized
                  </span>
                </div>

                <div className="space-y-3">
                  {[
                    {
                      icon: Users,
                      title: "Student profiles",
                      subtitle: "Personal and guardian information",
                    },
                    {
                      icon: BookOpen,
                      title: "Classes & batches",
                      subtitle: "Academic structure and organization",
                    },
                    {
                      icon: FileText,
                      title: "Admissions",
                      subtitle: "Enrollment and student history",
                    },
                    {
                      icon: ClipboardCheck,
                      title: "Assessments",
                      subtitle: "Exams and evaluation workflows",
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
              <GraduationCap size={29} />
            </div>

            <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
              Bring your institution together.
            </h2>

            <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-blue-100 sm:text-base">
              Start with a more organized way to manage students, academic
              activities, and institutional information.
            </p>

            <Link
              href="/dashboard"
              className="mt-8 inline-flex items-center gap-3 rounded-xl bg-white px-7 py-4 text-sm font-bold text-blue-800 transition hover:bg-blue-50"
            >
              Open LearnDesk
              <ArrowRight size={17} />
            </Link>
          </div>
        </section>
      </main>

    </div>
  );
}
