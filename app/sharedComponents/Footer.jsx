import Link from "next/link";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-brand-border bg-brand-card">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-6 py-6 text-sm sm:flex-row lg:px-8">
        
        {/* Copyright & Credits */}
        <div className="flex flex-col items-center gap-1 text-center sm:items-start sm:text-left">
          <p className="text-brand-muted" suppressHydrationWarning>
            © {currentYear} Universal <span className="font-semibold text-brand-dark">LMS</span>. All rights reserved.
          </p>
          <p className="text-xs text-brand-muted/80">
            Crafted by{" "}
            <span className="font-medium text-brand-dark">Ahmed Nashif</span> at{" "}
            <span className="font-medium text-brand-dark">
              Frame House Creative
            </span>
          </p>
        </div>

        {/* Footer Links */}
        <div className="flex items-center gap-6">
          <Link
            href="/privacy"
            className="text-brand-muted transition hover:text-brand-primary"
          >
            Privacy
          </Link>
          <Link
            href="/terms"
            className="text-brand-muted transition hover:text-brand-primary"
          >
            Terms
          </Link>
          <Link
            href="/help"
            className="text-brand-muted transition hover:text-brand-primary"
          >
            Help
          </Link>
        </div>

      </div>
    </footer>
  );
}