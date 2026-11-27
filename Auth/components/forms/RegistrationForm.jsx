"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import {
  ArrowRight,
  Check,
  ShieldCheck,
  Sparkles,
  Loader2,
} from "lucide-react";
import useAuth from "@/Auth/hooks/useAuth";

const RegisterForm = () => {
  const router = useRouter();
  const { register: registerAuth, loginWithGoogle } = useAuth();

  const [error, setError] = useState("");
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  const {
    register: registerField,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  const password = watch("password");
  const isLoading = isSubmitting || isGoogleLoading;

  const onSubmit = async (data) => {
    try {
      setError("");
      await registerAuth({
        name: data.name,
        email: data.email,
        password: data.password,
      });
      router.push("/dashboard");
    } catch (error) {
      console.error(error);
      setError(getAuthErrorMessage(error));
    }
  };

  const handleGoogleRegister = async () => {
    try {
      setError("");
      setIsGoogleLoading(true);
      await loginWithGoogle();
      router.push("/dashboard");
    } catch (error) {
      console.error(error);
      setError(getAuthErrorMessage(error));
    } finally {
      setIsGoogleLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-brand-dark">
      <div className="grid min-h-screen lg:grid-cols-2">
        {/* =====================================================
            LEFT SIDE — BRAND PANEL (Matching Login Layout)
        ===================================================== */}
        <section className="relative hidden overflow-hidden lg:flex">
          {/* Background & Glows */}
          <div className="absolute inset-0 bg-brand-dark" />
          <div className="absolute -left-32 -top-32 h-[500px] w-[500px] rounded-full bg-brand-primary/20 blur-[120px]" />
          <div className="absolute -bottom-32 -right-32 h-[500px] w-[500px] rounded-full bg-brand-accent/20 blur-[120px]" />

          {/* Grid pattern overlay */}
          <div
            className="absolute inset-0 opacity-[0.06]"
            style={{
              backgroundImage:
                "linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)",
              backgroundSize: "50px 50px",
            }}
          />

          <div className="relative z-10 flex w-full flex-col justify-between p-12 xl:p-16">
            {/* Logo */}
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-sm font-black text-brand-dark shadow-sm">
                U
              </div>
              <span className="text-lg font-bold tracking-tight text-white">
                Universal LMS
              </span>
            </div>

            {/* Main Copy */}
            <div className="max-w-lg">
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-zinc-300 backdrop-blur">
                <Sparkles size={13} className="text-brand-accent" />
                AI-Assisted Assessment & Training Platform
              </div>

              <h2 className="text-4xl font-bold leading-tight tracking-tight text-white xl:text-5xl">
                Start your journey.
                <br />
                <span className="text-brand-muted">Build your future.</span>
              </h2>

              <p className="mt-5 max-w-md text-sm leading-6 text-zinc-400">
                Join our institutional training portal to access interactive
                exams, automated evaluations, and comprehensive course modules.
              </p>

              {/* Features */}
              <div className="mt-8 space-y-3">
                <Feature text="Advanced MCQ & Matching Engines" />
                <Feature text="AI-assisted written test grading" />
                <Feature text="Institutional gradebook & rosters" />
              </div>
            </div>

            {/* Bottom Footer */}
            <div className="flex items-center gap-2 text-xs text-zinc-500">
              <ShieldCheck size={14} className="text-brand-primary" />
              Secure institutional onboarding powered by Firebase
            </div>
          </div>
        </section>

        {/* =====================================================
            RIGHT SIDE — REGISTRATION FORM
        ===================================================== */}
        <section className="relative flex min-h-screen items-center justify-center bg-brand-bg px-5 py-12">
          {/* Mobile Logo */}
          <div className="absolute left-5 top-6 flex items-center gap-2 lg:hidden">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-dark text-xs font-black text-white">
              U
            </div>
            <span className="font-bold text-brand-dark">Universal LMS</span>
          </div>

          <div className="w-full max-w-md">
            {/* Heading */}
            <div className="mb-8">
              <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-brand-primary">
                Get Started
              </p>
              <h1 className="text-3xl font-bold tracking-tight text-brand-dark">
                Create your account
              </h1>
              <p className="mt-2 text-sm leading-6 text-brand-muted">
                Enter your details below to set up your portal profile.
              </p>
            </div>

            {/* Error Message */}
            {error && (
              <div className="mb-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-700 shadow-sm">
                <div className="mt-0.5 h-2 w-2 shrink-0 rounded-full bg-red-500" />
                <span>{error}</span>
              </div>
            )}

            {/* Form Card */}
            <div className="rounded-2xl border border-brand-border bg-brand-card p-6 shadow-[0_20px_60px_-20px_rgba(0,0,0,0.08)] sm:p-7">
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                {/* Name */}
                <div>
                  <label
                    htmlFor="name"
                    className="mb-2 block text-sm font-medium text-brand-dark"
                  >
                    Full Name
                  </label>
                  <input
                    id="name"
                    type="text"
                    disabled={isLoading}
                    autoComplete="name"
                    placeholder="Ahmed Nashif"
                    {...registerField("name", {
                      required: "Name is required",
                      minLength: {
                        value: 2,
                        message: "Name must be at least 2 characters.",
                      },
                    })}
                    className={`h-11 w-full rounded-xl border bg-brand-bg px-3.5 text-sm text-brand-dark outline-none transition placeholder:text-brand-muted focus:bg-white focus:ring-4 disabled:opacity-60 ${
                      errors.name
                        ? "border-red-300 focus:border-red-500 focus:ring-red-100"
                        : "border-brand-border focus:border-brand-primary focus:ring-brand-primary/10"
                    }`}
                  />
                  {errors.name && (
                    <p className="mt-1.5 text-xs text-red-600">
                      {errors.name.message}
                    </p>
                  )}
                </div>

                {/* Email */}
                <div>
                  <label
                    htmlFor="email"
                    className="mb-2 block text-sm font-medium text-brand-dark"
                  >
                    Email address
                  </label>
                  <input
                    id="email"
                    type="email"
                    disabled={isLoading}
                    autoComplete="email"
                    placeholder="you@institution.edu"
                    {...registerField("email", {
                      required: "Email is required",
                    })}
                    className={`h-11 w-full rounded-xl border bg-brand-bg px-3.5 text-sm text-brand-dark outline-none transition placeholder:text-brand-muted focus:bg-white focus:ring-4 disabled:opacity-60 ${
                      errors.email
                        ? "border-red-300 focus:border-red-500 focus:ring-red-100"
                        : "border-brand-border focus:border-brand-primary focus:ring-brand-primary/10"
                    }`}
                  />
                  {errors.email && (
                    <p className="mt-1.5 text-xs text-red-600">
                      {errors.email.message}
                    </p>
                  )}
                </div>

                {/* Password */}
                <div>
                  <label
                    htmlFor="password"
                    className="mb-2 block text-sm font-medium text-brand-dark"
                  >
                    Password
                  </label>
                  <input
                    id="password"
                    type="password"
                    disabled={isLoading}
                    autoComplete="new-password"
                    placeholder="••••••••"
                    {...registerField("password", {
                      required: "Password is required",
                      minLength: {
                        value: 6,
                        message: "Password must be at least 6 characters.",
                      },
                    })}
                    className={`h-11 w-full rounded-xl border bg-brand-bg px-3.5 text-sm text-brand-dark outline-none transition placeholder:text-brand-muted focus:bg-white focus:ring-4 disabled:opacity-60 ${
                      errors.password
                        ? "border-red-300 focus:border-red-500 focus:ring-red-100"
                        : "border-brand-border focus:border-brand-primary focus:ring-brand-primary/10"
                    }`}
                  />
                  {errors.password && (
                    <p className="mt-1.5 text-xs text-red-600">
                      {errors.password.message}
                    </p>
                  )}
                </div>

                {/* Confirm Password */}
                <div>
                  <label
                    htmlFor="confirmPassword"
                    className="mb-2 block text-sm font-medium text-brand-dark"
                  >
                    Confirm Password
                  </label>
                  <input
                    id="confirmPassword"
                    type="password"
                    disabled={isLoading}
                    autoComplete="new-password"
                    placeholder="••••••••"
                    {...registerField("confirmPassword", {
                      required: "Please confirm your password.",
                      validate: (value) =>
                        value === password || "Passwords do not match.",
                    })}
                    className={`h-11 w-full rounded-xl border bg-brand-bg px-3.5 text-sm text-brand-dark outline-none transition placeholder:text-brand-muted focus:bg-white focus:ring-4 disabled:opacity-60 ${
                      errors.confirmPassword
                        ? "border-red-300 focus:border-red-500 focus:ring-red-100"
                        : "border-brand-border focus:border-brand-primary focus:ring-brand-primary/10"
                    }`}
                  />
                  {errors.confirmPassword && (
                    <p className="mt-1.5 text-xs text-red-600">
                      {errors.confirmPassword.message}
                    </p>
                  )}
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={isLoading}
                  className="group mt-2 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-brand-dark text-sm font-semibold text-white shadow-md transition hover:bg-brand-primary disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      Creating account...
                    </>
                  ) : (
                    <>
                      Create account
                      <ArrowRight
                        size={16}
                        className="transition-transform group-hover:translate-x-0.5"
                      />
                    </>
                  )}
                </button>
              </form>

              {/* Divider */}
              <div className="my-6 flex items-center gap-3">
                <div className="h-px flex-1 bg-brand-border" />
                <span className="text-[10px] font-semibold uppercase tracking-wider text-brand-muted">
                  Or continue with
                </span>
                <div className="h-px flex-1 bg-brand-border" />
              </div>

              {/* Google Button */}
              <button
                type="button"
                onClick={handleGoogleRegister}
                disabled={isLoading}
                className="flex h-11 w-full items-center justify-center gap-3 rounded-xl border border-brand-border bg-brand-card text-sm font-semibold text-brand-dark shadow-sm transition hover:border-brand-muted/40 hover:bg-brand-bg disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isGoogleLoading ? (
                  <Loader2
                    size={16}
                    className="animate-spin text-brand-muted"
                  />
                ) : (
                  <GoogleIcon />
                )}
                {isGoogleLoading ? "Connecting..." : "Continue with Google"}
              </button>
            </div>

            {/* Login Link */}
            <p className="mt-6 text-center text-sm text-brand-muted">
              Already have an account?{" "}
              <Link
                href="/login"
                className="font-semibold text-brand-dark hover:underline"
              >
                Sign in
              </Link>
            </p>

            {/* Footer */}
            <p className="mt-8 text-center text-xs text-brand-muted">
              By continuing, you agree to our Terms and Privacy Policy.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
};

// ============================================================
// FEATURE ITEM
// ============================================================

const Feature = ({ text }) => {
  return (
    <div className="flex items-center gap-3 text-sm text-zinc-300">
      <div className="flex h-5 w-5 items-center justify-center rounded-full bg-white/10">
        <Check size={11} className="text-brand-accent" />
      </div>
      {text}
    </div>
  );
};

// ============================================================
// GOOGLE ICON
// ============================================================

const GoogleIcon = () => {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M21.35 12.23c0-.71-.06-1.4-.18-2.05H12v3.88h5.23a4.47 4.47 0 0 1-1.94 2.93v2.44h3.14c1.84-1.69 2.92-4.18 2.92-7.2Z"
      />
      <path
        fill="#34A853"
        d="M12 21.7c2.63 0 4.84-.87 6.45-2.35l-3.14-2.44c-.87.58-1.98.92-3.31.92-2.54 0-4.7-1.72-5.47-4.03H3.28v2.52A9.74 9.74 0 0 0 12 21.7Z"
      />
      <path
        fill="#FBBC05"
        d="M6.53 13.8A5.86 5.86 0 0 1 6.22 12c0-.63.11-1.24.31-1.8V7.68H3.28A9.75 9.75 0 0 0 2.25 12c0 1.57.38 3.05 1.03 4.32l3.25-2.52Z"
      />
      <path
        fill="#EA4335"
        d="M12 6.17c1.43 0 2.72.49 3.73 1.45l2.8-2.8C16.84 3.27 14.63 2.3 12 2.3a9.74 9.74 0 0 0-8.72 5.38l3.25 2.52C7.3 7.89 9.46 6.17 12 6.17Z"
      />
    </svg>
  );
};

// ============================================================
// FIREBASE ERROR MESSAGES
// ============================================================

function getAuthErrorMessage(error) {
  switch (error?.code) {
    case "auth/email-already-in-use":
      return "An account already exists with this email.";
    case "auth/invalid-email":
      return "Please enter a valid email address.";
    case "auth/weak-password":
      return "The password is too weak.";
    case "auth/popup-closed-by-user":
      return "Google sign-in was cancelled.";
    default:
      return error?.message || "Something went wrong. Please try again.";
  }
}

export default RegisterForm;
