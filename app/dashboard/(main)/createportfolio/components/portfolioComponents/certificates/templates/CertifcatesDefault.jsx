"use client";

import React, { useMemo } from "react";
import {
  Award,
  Calendar,
  Building2,
  ShieldCheck,
  ExternalLink,
} from "lucide-react";

const ensureUrl = (value) => {
  const trimmed = String(value || "").trim();
  if (!trimmed) return "";
  return trimmed.startsWith("http://") || trimmed.startsWith("https://")
    ? trimmed
    : `https://${trimmed}`;
};

const CertificatesDefault = ({
  items = [],
  certificates = [],
  certifications = [],
}) => {
  const normalizedCertificates = useMemo(() => {
    const rawList =
      Array.isArray(items) && items.length > 0
        ? items
        : Array.isArray(certificates) && certificates.length > 0
        ? certificates
        : Array.isArray(certifications)
        ? certifications
        : [];

    return rawList
      .map((cert, idx) => {
        if (!cert) return null;

        if (typeof cert === "string") {
          const title = cert.trim();
          return title
            ? {
                id: `cert-${idx}`,
                title,
                issuer: "",
                date: "",
                credentialId: "",
                description: "",
                href: "",
              }
            : null;
        }

        if (typeof cert === "object") {
          const title = String(
            cert.title ||
              cert.name ||
              cert.certificate ||
              cert.certification ||
              ""
          ).trim();
          if (!title) return null;

          const issueDate = String(
            cert.date || cert.issueDate || cert.year || ""
          ).trim();
          const expiryDate = String(
            cert.expiryDate || cert.expirationDate || ""
          ).trim();
          const dateRange = [issueDate, expiryDate]
            .filter(Boolean)
            .join(" – ");

          return {
            id: cert.id || `cert-${idx}`,
            title,
            issuer: String(
              cert.issuer ||
                cert.organization ||
                cert.authority ||
                cert.provider ||
                ""
            ).trim(),
            date: dateRange,
            credentialId: String(
              cert.credentialId || cert.certificateId || cert.licenseId || ""
            ).trim(),
            description: String(
              cert.description || cert.summary || cert.details || ""
            ).trim(),
            href: ensureUrl(
              cert.credentialUrl || cert.link || cert.url || cert.verifyUrl
            ),
          };
        }

        return null;
      })
      .filter(Boolean);
  }, [items, certificates, certifications]);

  if (normalizedCertificates.length === 0) return null;

  return (
    <section className="mt-12 rounded-3xl border border-white/10 bg-white/[0.03] p-6 sm:p-8">
      <h2 className="flex items-center gap-2 text-2xl font-bold text-white">
        <Award size={22} className="text-amber-400" />
        Certificates &amp; Credentials
      </h2>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {normalizedCertificates.map(
          ({
            id,
            title,
            issuer,
            date,
            credentialId,
            description,
            href,
          }) => (
            <article
              key={id}
              className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-white/[0.02] p-5 transition hover:border-amber-400/35 hover:bg-white/[0.04]"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-base font-bold text-white">{title}</h3>

                  {href && (
                    <a
                      href={href}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-amber-300 hover:underline"
                    >
                      Verify <ExternalLink size={12} />
                    </a>
                  )}
                </div>

                {(issuer || date) && (
                  <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400">
                    {issuer && (
                      <span className="inline-flex items-center gap-1.5 font-medium text-amber-300">
                        <Building2 size={12} className="text-amber-400" />
                        {issuer}
                      </span>
                    )}
                    {date && (
                      <span className="inline-flex items-center gap-1">
                        <Calendar size={12} className="text-amber-400/80" />
                        {date}
                      </span>
                    )}
                  </div>
                )}

                {description && (
                  <p className="mt-3 whitespace-pre-line text-sm leading-7 text-slate-300">
                    {description}
                  </p>
                )}
              </div>

              {credentialId && (
                <div className="mt-4 flex items-center gap-1.5 border-t border-white/[0.07] pt-3 text-xs text-slate-400">
                  <ShieldCheck size={13} className="shrink-0 text-amber-400" />
                  <span className="truncate">ID: {credentialId}</span>
                </div>
              )}
            </article>
          )
        )}
      </div>
    </section>
  );
};

export default CertificatesDefault;