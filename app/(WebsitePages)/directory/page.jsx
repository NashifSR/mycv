"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Search,
  Briefcase,
  Building2,
  MapPin,
  Phone,
  ArrowUpRight,
  Loader2,
  AlertCircle,
  User,
} from "lucide-react";
import useAssets from "@/API/useAssets";

const resolveRouteKey = (asset) =>
  asset?.slug || asset?.data?.slug || asset?._id || asset?.id || "";

const resolveRole = (data) =>
  data?.professionalTitle || data?.role || data?.profession || "";

const resolveCompany = (asset, data) =>
  data?.organization ||
  data?.company ||
  data?.experience?.[0]?.company ||
  (asset?.business && asset.business !== "professional" ? asset.business : "") ||
  "";

const resolveLocation = (data) => {
  if (data?.location) return data.location;
  const presentAddress =
    data?.addresses?.find((a) =>
      String(a?.label || "").toLowerCase().includes("present")
    ) || data?.addresses?.[0];
  return presentAddress?.city || presentAddress?.area || "";
};

const resolvePhone = (data) => data?.phone || data?.mobile || "";

const resolvePortrait = (data) => {
  const portrait = data?.media?.heroPortrait;
  if (!portrait) return "";
  if (typeof portrait === "string") return portrait;
  return portrait?.url || portrait?.secure_url || portrait?.src || "";
};

const PortfolioDirectory = () => {
  const { assets = [], loading, error } = useAssets({
    type: "cv_portfolio",
  });

  const [search, setSearch] = useState("");

  const profiles = useMemo(() => {
    const query = search.toLowerCase().trim();

    return assets.filter((asset) => {
      const data = asset?.data || {};
      const routeKey = resolveRouteKey(asset);
      if (!routeKey) return false;
      if (!query) return true;

      const role = resolveRole(data);
      const company = resolveCompany(asset, data);
      const location = resolveLocation(data);
      const skillNames = (data.skills || []).map((s) =>
        typeof s === "string" ? s : s?.name || ""
      );

      return [
        data.fullName,
        role,
        company,
        location,
        routeKey,
        data.education,
        ...skillNames,
        ...(data.badges || []),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(query);
    });
  }, [assets, search]);

  if (loading && assets.length === 0) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-[#0B0F17] text-slate-300">
        <div className="flex items-center gap-3 text-sm font-medium">
          <Loader2 size={18} className="animate-spin text-amber-400" />
          <span>Loading portfolios...</span>
        </div>
      </div>
    );
  }

  return (
    <section className="min-h-screen bg-[#0B0F17] px-5 py-12 text-slate-100 sm:px-8">
      <div className="mx-auto max-w-6xl">
        {/* Header & Search */}
        <div className="flex flex-col justify-between gap-6 border-b border-white/10 pb-8 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-amber-400">
              Portfolio Showcase
            </span>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              Portfolios
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              {profiles.length}{" "}
              {profiles.length === 1 ? "portfolio" : "portfolios"} available
            </p>
          </div>

          <div className="relative w-full sm:max-w-sm">
            <Search
              size={16}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, role, organization, location..."
              className="w-full rounded-xl border border-white/10 bg-white/[0.04] py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-400 outline-none transition focus:border-amber-400/50 focus:bg-white/[0.07]"
            />
          </div>
        </div>

        {/* Error State */}
        {error && (
          <div className="mt-6 flex items-center gap-2.5 rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-200">
            <AlertCircle size={16} className="shrink-0 text-red-400" />
            <span>
              {error?.message || "Could not load portfolio records from the server."}
            </span>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && profiles.length === 0 && (
          <div className="mt-12 rounded-2xl border border-white/10 bg-white/[0.02] p-12 text-center">
            <p className="text-base font-semibold text-white">
              No matching portfolios found
            </p>
            <p className="mt-1 text-sm text-slate-400">
              {search
                ? `No portfolios matched "${search}".`
                : "No portfolios have been published yet."}
            </p>
          </div>
        )}

        {/* Portfolio List */}
        {profiles.length > 0 && (
          <div className="mt-8 divide-y divide-white/10 overflow-hidden rounded-2xl border border-white/10 bg-white/[0.02]">
            {profiles.map((asset) => {
              const data = asset?.data || {};
              const routeKey = resolveRouteKey(asset);
              const role = resolveRole(data);
              const company = resolveCompany(asset, data);
              const location = resolveLocation(data);
              const phone = resolvePhone(data);
              const portraitUrl = resolvePortrait(data);

              return (
                <Link
                  key={asset?._id || asset?.id || routeKey}
                  href={`/directory/${encodeURIComponent(routeKey)}`}
                  className="group flex flex-col gap-4 px-5 py-4 transition hover:bg-white/[0.05] sm:flex-row sm:items-center sm:justify-between sm:px-6"
                >
                  {/* Left: Avatar + Name, Role & Organization */}
                  <div className="flex min-w-0 flex-1 items-center gap-4">
                    {portraitUrl ? (
                      <img
                        src={portraitUrl}
                        alt={data.fullName || "Portfolio owner"}
                        className="h-12 w-12 shrink-0 rounded-xl border border-white/10 object-cover object-top"
                      />
                    ) : (
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-amber-400/20 bg-amber-400/10 text-amber-300">
                        <User size={20} />
                      </div>
                    )}

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                        <h2 className="truncate text-base font-bold text-white group-hover:text-amber-300">
                          {data.fullName || "Unnamed Portfolio"}
                        </h2>

                        {data.badges?.length > 0 && (
                          <div className="hidden flex-wrap gap-1.5 md:flex">
                            {data.badges.slice(0, 3).map((badge) => (
                              <span
                                key={badge}
                                className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-[11px] font-medium text-slate-300"
                              >
                                {badge}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-400">
                        {role && (
                          <span className="flex items-center gap-1.5 font-medium text-slate-300">
                            <Briefcase
                              size={12}
                              className="shrink-0 text-amber-400"
                            />
                            {role}
                          </span>
                        )}

                        {company && (
                          <span className="flex items-center gap-1.5">
                            <Building2
                              size={12}
                              className="shrink-0 text-slate-500"
                            />
                            {company}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Right: Location / Contact + Action */}
                  <div className="flex shrink-0 items-center justify-between gap-6 border-t border-white/[0.06] pt-3 text-xs sm:justify-end sm:border-t-0 sm:pt-0">
                    <div className="flex items-center gap-4 text-slate-400">
                      {location && (
                        <span className="flex items-center gap-1.5">
                          <MapPin
                            size={13}
                            className="shrink-0 text-amber-400"
                          />
                          <span>{location}</span>
                        </span>
                      )}

                      {phone && (
                        <span className="hidden items-center gap-1.5 lg:flex">
                          <Phone
                            size={13}
                            className="shrink-0 text-slate-500"
                          />
                          <span>{phone}</span>
                        </span>
                      )}
                    </div>

                    <span className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/25 bg-amber-400/10 px-3 py-1.5 font-bold text-amber-300 transition group-hover:border-amber-400 group-hover:bg-amber-400 group-hover:text-slate-950">
                      View Portfolio
                      <ArrowUpRight size={14} />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};

export default PortfolioDirectory;