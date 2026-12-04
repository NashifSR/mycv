"use client";

import React, { useMemo } from "react";
import {
  UserCheck,
  Mail,
  Phone,
  Building2,
  Linkedin,
  User,
  Quote,
} from "lucide-react";

const getImageUrl = (item) => {
  if (!item) return "";
  if (typeof item === "string") return item;
  return item?.url || item?.secure_url || item?.src || "";
};

const ensureUrl = (value) => {
  const trimmed = String(value || "").trim();
  if (!trimmed) return "";
  return trimmed.startsWith("http://") || trimmed.startsWith("https://")
    ? trimmed
    : `https://${trimmed}`;
};

const ReferencesDefault = ({ items = [], references = [] }) => {
  const normalizedReferences = useMemo(() => {
    const rawList =
      Array.isArray(items) && items.length > 0
        ? items
        : Array.isArray(references)
        ? references
        : [];

    return rawList
      .map((ref, idx) => {
        if (!ref) return null;

        if (typeof ref === "string") {
          const name = ref.trim();
          return name
            ? {
                id: `ref-${idx}`,
                name,
                designation: "",
                organization: "",
                relationship: "",
                email: "",
                phone: "",
                telHref: "",
                linkedin: "",
                note: "",
                avatar: "",
              }
            : null;
        }

        if (typeof ref === "object") {
          const name = String(
            ref.name || ref.fullName || ref.person || ""
          ).trim();
          if (!name) return null;

          const phone = String(ref.phone || ref.mobile || "").trim();

          return {
            id: ref.id || `ref-${idx}`,
            name,
            designation: String(
              ref.designation || ref.role || ref.title || ref.position || ""
            ).trim(),
            organization: String(
              ref.organization || ref.company || ref.institution || ""
            ).trim(),
            relationship: String(
              ref.relationship || ref.relation || ref.context || ""
            ).trim(),
            email: String(ref.email || "").trim(),
            phone,
            telHref: phone
              ? `tel:${phone.replace(/[^+\d]/g, "")}`
              : "",
            linkedin: ensureUrl(ref.linkedin || ref.link || ref.url),
            note: String(
              ref.note || ref.quote || ref.remarks || ref.description || ""
            ).trim(),
            avatar: getImageUrl(ref.photo || ref.avatar || ref.image),
          };
        }

        return null;
      })
      .filter(Boolean);
  }, [items, references]);

  if (normalizedReferences.length === 0) return null;

  return (
    <section className="mt-12 rounded-3xl border border-white/10 bg-white/[0.03] p-6 sm:p-8">
      <h2 className="flex items-center gap-2 text-2xl font-bold text-white">
        <UserCheck size={22} className="text-amber-400" />
        References
      </h2>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {normalizedReferences.map(
          ({
            id,
            name,
            designation,
            organization,
            relationship,
            email,
            phone,
            telHref,
            linkedin,
            note,
            avatar,
          }) => (
            <article
              key={id}
              className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-white/[0.02] p-5 transition hover:border-amber-400/35 hover:bg-white/[0.04]"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    {avatar ? (
                      <img
                        src={avatar}
                        alt={name}
                        loading="lazy"
                        className="h-11 w-11 shrink-0 rounded-full border border-white/10 object-cover"
                      />
                    ) : (
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-amber-400">
                        <User size={18} />
                      </div>
                    )}

                    <div className="min-w-0">
                      <h3 className="truncate text-base font-bold text-white">
                        {name}
                      </h3>
                      {designation && (
                        <p className="truncate text-xs font-semibold text-amber-300">
                          {designation}
                        </p>
                      )}
                    </div>
                  </div>

                  {relationship && (
                    <span className="shrink-0 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                      {relationship}
                    </span>
                  )}
                </div>

                {organization && (
                  <p className="mt-3 flex items-center gap-1.5 text-xs font-medium text-slate-300">
                    <Building2 size={13} className="shrink-0 text-amber-400" />
                    <span className="truncate">{organization}</span>
                  </p>
                )}

                {note && (
                  <p className="mt-3 flex items-start gap-2 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3 text-xs leading-6 text-slate-300">
                    <Quote
                      size={13}
                      className="mt-1 shrink-0 text-amber-400/75"
                    />
                    <span>{note}</span>
                  </p>
                )}
              </div>

              {(email || phone || linkedin) && (
                <div className="mt-4 space-y-1.5 border-t border-white/[0.07] pt-3.5 text-xs text-slate-300">
                  {email && (
                    <a
                      href={`mailto:${email}`}
                      className="flex items-center gap-2 truncate transition hover:text-amber-300"
                    >
                      <Mail size={13} className="shrink-0 text-amber-400" />
                      <span className="truncate">{email}</span>
                    </a>
                  )}

                  {phone && (
                    <a
                      href={telHref}
                      className="flex items-center gap-2 transition hover:text-amber-300"
                    >
                      <Phone size={13} className="shrink-0 text-amber-400" />
                      <span>{phone}</span>
                    </a>
                  )}

                  {linkedin && (
                    <a
                      href={linkedin}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 pt-0.5 font-semibold text-amber-300 hover:underline"
                    >
                      <Linkedin size={13} className="shrink-0" />
                      <span>LinkedIn Profile</span>
                    </a>
                  )}
                </div>
              )}
            </article>
          )
        )}
      </div>
    </section>
  );
};

export default ReferencesDefault;