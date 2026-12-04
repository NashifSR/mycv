"use client";

import React, { useMemo } from "react";
import { useParams } from "next/navigation";
import useAssets from "@/API/useAssets";
import PortfolioDetailsView from "@/app/dashboard/(main)/createportfolio/components/PortfolioDetailsView";

const safeDecode = (value) => {
  if (!value) return "";
  try {
    return decodeURIComponent(String(value));
  } catch {
    return String(value);
  }
};

export default function PortfolioDetailsPage() {
  const params = useParams();
  const rawSlug = params?.slug;
  const decodedSlug = safeDecode(rawSlug);

  const {
    assets = [],
    loading,
    error,
  } = useAssets({
    type: "cv_portfolio",
  });

  const matchedAsset = useMemo(() => {
    if (!decodedSlug || !Array.isArray(assets)) return null;
    const target = decodedSlug.toLowerCase();

    return (
      assets.find((asset) => {
        const candidates = [
          asset?.slug,
          asset?.data?.slug,
          asset?._id,
          asset?.id,
        ]
          .filter(Boolean)
          .map((v) => String(v).toLowerCase());

        return candidates.includes(target);
      }) || null
    );
  }, [assets, decodedSlug]);

  return (
    <PortfolioDetailsView
      asset={matchedAsset}
      slug={decodedSlug || rawSlug || ""}
      loading={loading}
      error={error}
    />
  );
}
