"use client";

import React, { useMemo } from "react";
import { Wrench } from "lucide-react";

const SkillsDefault = ({ items = [], skills = [] }) => {
  const normalizedSkills = useMemo(() => {
    const rawList =
      Array.isArray(items) && items.length > 0
        ? items
        : Array.isArray(skills)
        ? skills
        : [];

    return rawList
      .map((skill, idx) => {
        if (!skill) return null;
        if (typeof skill === "string") {
          const name = skill.trim();
          return name ? { id: `skill-${idx}`, name, level: "" } : null;
        }
        if (typeof skill === "object") {
          const name = String(
            skill.name || skill.title || skill.label || ""
          ).trim();
          const level = String(
            skill.level || skill.proficiency || skill.rating || ""
          ).trim();
          return name
            ? { id: skill.id || `skill-${idx}`, name, level }
            : null;
        }
        return null;
      })
      .filter(Boolean);
  }, [items, skills]);

  if (normalizedSkills.length === 0) return null;

  return (
    <section className="mt-12 rounded-3xl border border-white/10 bg-white/[0.03] p-6 sm:p-8">
      <h2 className="flex items-center gap-2 text-2xl font-bold text-white">
        <Wrench size={22} className="text-amber-400" />
        Skills
      </h2>

      <ul className="mt-6 flex flex-wrap gap-2.5">
        {normalizedSkills.map(({ id, name, level }) => (
          <li
            key={id}
            className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-xs font-medium text-slate-200 transition hover:border-amber-400/40 hover:text-amber-200"
          >
            <span>{name}</span>
            {level && (
              <span className="rounded-full bg-amber-400/15 px-2 py-0.5 text-[10px] font-semibold text-amber-300">
                {level}
              </span>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
};

export default SkillsDefault;