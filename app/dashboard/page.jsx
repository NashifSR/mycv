"use client";

import { Construction } from "lucide-react";

const DashboardPage = () => {
  return (
    <main className="flex min-h-[80vh] items-center justify-center bg-zinc-100 px-6">
      <div className="max-w-md text-center">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl bg-white text-zinc-700 shadow-sm">
          <Construction size={36} />
        </div>

        <h1 className="mt-6 text-2xl font-bold tracking-tight text-zinc-950">
          Under Construction
        </h1>

        <p className="mt-3 text-sm leading-6 text-zinc-500">
          We're working on something better. The dashboard will be available
          soon.
        </p>
      </div>
    </main>
  );
};

export default DashboardPage;