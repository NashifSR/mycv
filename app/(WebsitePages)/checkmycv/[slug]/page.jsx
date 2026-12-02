
"use client";

import React from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Phone,
  MapPin,
  Users,
  Shield,
  Loader2,
  User,
} from "lucide-react";

import useAssets from "@/API/useAssets";
import CvHero from "./components/hero/CvHero";
import CvGallery from "./components/gallery/CvGallery";

const CvDetails = () => {
  const { slug } = useParams();

  const {
    assets = [],
    loading,
    error,
  } = useAssets({
    type: "cv_portfolio",
  });

  const profile = assets.find((asset) => asset.data?.slug === slug)?.data;

  if (loading && assets.length === 0) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0B0F17] text-slate-300">
        <Loader2 size={18} className="mr-2 animate-spin text-amber-400" />
        Loading CV...
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#0B0F17] px-6 text-center text-slate-200">
        <p className="text-lg font-bold text-white">CV not found</p>
        <p className="mt-1 text-sm text-slate-400">
          {error?.message || `No CV matched "${slug}".`}
        </p>

        <Link
          href="/checkmycv"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-amber-400 px-5 py-2.5 text-sm font-bold text-slate-950"
        >
          <ArrowLeft size={15} />
          Back to CV List
        </Link>
      </div>
    );
  }

  const badges = profile.badges || [];
  const personal = profile.personal || [];
  const family = profile.family || [];
  const addresses = profile.addresses || [];
  const media = profile.media || {};

  const imageLinks = {
    bike: "https://i.ibb.co.com/YTPgvFyb/ahasan-on-bike.jpg",
    field: "https://i.ibb.co.com/7dpc6NxM/ahasan-on-field.jpg",
    passport: "https://i.ibb.co.com/G3379gL0/ahasan-passport-size.jpg",
    street: "https://i.ibb.co.com/qKF2FTW/ahasan-portrait-on-street.jpg",
    road: "https://i.ibb.co.com/GKkP2Nw/ahasan-slefie-on-road.jpg",
  };

  // Use the existing hero portrait if available.
  const heroMedia = {
    ...media,
    heroPortrait: media.heroPortrait || imageLinks.passport,
  };

  const telHref = profile.mobile
    ? `tel:${String(profile.mobile).replace(/[^+\d]/g, "")}`
    : "";

  // Portfolio Gallery
  const gallery = [
    { src: imageLinks.bike, title: "On the Road" },
    { src: imageLinks.field, title: "Outdoor Moments" },
    { src: imageLinks.passport, title: "Professional Portrait" },
    { src: imageLinks.street, title: "Street Portrait" },
    { src: imageLinks.road, title: "Road Trip" },
  ];

  return (
    <div className="min-h-screen bg-[#0B0F17] text-slate-100">
      <main className="mx-auto max-w-6xl px-5 pb-24 pt-8 sm:px-8">

        {/* Hero */}
        <CvHero
          profile={profile}
          media={heroMedia}
          badges={badges}
          telHref={telHref}
          variant="classic"
        />
  
        {/* Image Gallery */}
        <CvGallery
          gallery={gallery}
          variant="bento"
        />

        {/* About & Personal */}
        {(profile.about || personal.length > 0) && (
          <section className="mt-12 grid gap-6 lg:grid-cols-2">
            {profile.about && (
              <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 sm:p-8">
                <h2 className="text-xl font-bold text-white">About Me</h2>

                <p className="mt-4 whitespace-pre-line text-sm leading-8 text-slate-300">
                  {profile.about}
                </p>

                <div className="mt-6 flex items-center gap-2 border-t border-white/10 pt-4 text-xs text-slate-400">
                  <Shield size={14} className="text-amber-400" />
                  Integrity • Respect • Family Values
                </div>
              </div>
            )}

            {personal.length > 0 && (
              <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 sm:p-8">
                <h2 className="text-xl font-bold text-white">
                  Personal Information
                </h2>

                <dl className="mt-5 grid gap-3 sm:grid-cols-2">
                  {personal.map((item, index) => (
                    <div
                      key={item.label || index}
                      className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4"
                    >
                      <dt className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        {item.label}
                      </dt>
                      <dd className="mt-2 text-sm font-bold text-white">
                        {item.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}
          </section>
        )}

        {/* Family */}
        {family.length > 0 && (
          <section className="mt-12">
            <div className="mb-5">
              <span className="text-xs font-bold uppercase tracking-widest text-amber-400">
                Personal Life
              </span>

              <h2 className="mt-1 flex items-center gap-2 text-2xl font-bold text-white">
                <Users size={22} className="text-amber-400" />
                Family
              </h2>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {family.map((member, index) => (
                <div
                  key={`${member.relation || "member"}-${index}`}
                  className="overflow-hidden rounded-3xl border border-white/10 bg-white/[0.03]"
                >
                  {member.photo ? (
                    <img
                      src={member.photo}
                      alt={member.name || "Family member"}
                      loading="lazy"
                      className="h-52 w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-32 items-center justify-center bg-white/[0.03] text-slate-600">
                      <User size={40} />
                    </div>
                  )}

                  <div className="p-5">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-amber-300">
                      {member.relation}
                    </span>

                    <p className="mt-2 text-lg font-bold text-white">
                      {member.name}
                    </p>

                    {member.designation && (
                      <p className="mt-1 text-sm text-slate-400">
                        {member.designation}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Locations */}
        {addresses.length > 0 && (
          <section className="mt-12 rounded-3xl border border-white/10 bg-white/[0.03] p-6 sm:p-8">
            <h2 className="flex items-center gap-2 text-xl font-bold text-white">
              <MapPin size={20} className="text-amber-400" />
              Locations
            </h2>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {addresses.map((address, index) => (
                <div
                  key={address.label || index}
                  className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-5"
                >
                  <p className="text-xs font-bold uppercase tracking-wider text-amber-300">
                    {address.label}
                  </p>

                  <p className="mt-2 text-base font-bold text-white">
                    {address.area}
                  </p>

                  {address.city && (
                    <p className="mt-1 text-sm text-slate-400">
                      {address.city}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Footer Contact */}
        {profile.mobile && (
          <section className="mt-12 rounded-3xl border border-amber-400/20 bg-amber-400/[0.06] p-8 text-center">
            <h2 className="text-2xl font-bold text-white">
              Let's Get in Touch
            </h2>

            <p className="mt-2 text-sm text-slate-400">
              Interested in connecting? Feel free to contact me.
            </p>

            <a
              href={telHref}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-amber-400 px-6 py-3 text-sm font-bold text-slate-950 hover:bg-amber-300"
            >
              <Phone size={16} />
              {profile.mobile}
            </a>
          </section>
        )}
      </main>
    </div>
  );
};

export default CvDetails;
