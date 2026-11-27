
"use client";

import { AuthContext } from "@/Auth/context/AuthContext";
import axios from "axios";
import {
  useState,
  useEffect,
  useContext,
  useCallback,
  useMemo,
} from "react";

import {
  ASSETS_API_URL,
  getAuthHeaders,
} from "./config";

// ============================================================
// ASSET NORMALIZER
// ============================================================

const normalizeAsset = (item) => {
  if (!item || typeof item !== "object") return item;

  return {
    ...item,
    id: item.id || item._id || null,
    _id: item._id || item.id || null,
    data: item.data || {},
  };
};

// ============================================================
// FORM DATA HELPER
// ============================================================

const createAssetFormData = (payload) => {
  if (
    typeof FormData !== "undefined" &&
    payload instanceof FormData
  ) {
    return payload;
  }

  if (payload && typeof payload === "object") {
    const formData = new FormData();
    formData.append("data", JSON.stringify(payload));
    return formData;
  }

  throw new Error("Invalid asset payload provided.");
};

// ============================================================
// JSON PARAM HELPER
// ============================================================

const safeJSONStringify = (value, fallback = "{}") => {
  try {
    return JSON.stringify(value ?? {});
  } catch {
    return fallback;
  }
};

// ============================================================
// OBJECT HELPERS
// ============================================================

const isNonEmptyObject = (value) =>
  value &&
  typeof value === "object" &&
  !Array.isArray(value) &&
  Object.keys(value).length > 0;

// ============================================================
// RESPONSE NORMALIZER
// ============================================================

const normalizeGetResponse = (responseData) => {
  if (Array.isArray(responseData)) {
    return {
      items: responseData.map(normalizeAsset),
      pagination: null,
    };
  }

  if (
    responseData &&
    typeof responseData === "object"
  ) {
    const items = Array.isArray(responseData.items)
      ? responseData.items
      : Array.isArray(responseData.data)
        ? responseData.data
        : [];

    return {
      items: items.map(normalizeAsset),
      pagination: responseData.pagination || null,
    };
  }

  return {
    items: [],
    pagination: null,
  };
};

// ============================================================
// USE ASSETS HOOK
// ============================================================

const useAssets = (filters = {}) => {
  // ==========================================================
  // STABILIZE CONFIGURATION
  // ==========================================================

  const filtersKey = safeJSONStringify(filters);

  const stabilizedFilters = useMemo(
    () =>
      typeof filters === "object" && filters !== null
        ? filters
        : {},
    [filtersKey]
  );

  const {
    type,
    category,
    status,
    filters: dataFilters = {},
    sort = {},
    pagination: paginationConfig = {},
    ...extraFilters
  } = stabilizedFilters;

  const {
    user,
    loading: authLoading,
  } = useContext(AuthContext);

  // ==========================================================
  // STATE
  // ==========================================================

  const [assets, setAssets] = useState([]);
  const [businessProfileId, setBusinessProfileId] =
    useState(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState(null);

  const currentUserUid = user?.uid || null;

  const currentUserEmail =
    user?.email?.toLowerCase().trim() || null;

  const getAssetId = useCallback(
    (asset) => asset?.id || asset?._id || null,
    []
  );

  // ==========================================================
  // BACKGROUND BUSINESS PROFILE LOOKUP
  // ==========================================================

  useEffect(() => {
    let cancelled = false;

    const fetchProfileId = async () => {
      if (
        !currentUserUid ||
        type === "isp_business_profile"
      ) {
        setBusinessProfileId(null);
        return;
      }

      try {
        const headers = await getAuthHeaders();

        const params = {
          type: "isp_business_profile",
        };

        if (currentUserEmail) {
          params.email = currentUserEmail;
        }

        const response = await axios.get(
          ASSETS_API_URL,
          {
            params,
            headers,
          }
        );

        const result = normalizeGetResponse(response.data);

        if (!cancelled) {
          setBusinessProfileId(
            result.items.length > 0
              ? getAssetId(result.items[0])
              : null
          );
        }
      } catch (err) {
        if (!cancelled) {
          console.error(
            "Failed to fetch business profile ID:",
            err
          );

          setBusinessProfileId(null);
        }
      }
    };

    if (!authLoading) {
      fetchProfileId();
    }

    return () => {
      cancelled = true;
    };
  }, [
    currentUserUid,
    currentUserEmail,
    authLoading,
    type,
    getAssetId,
  ]);

  // ==========================================================
  // GET ASSETS
  // ==========================================================

  const getAssets = useCallback(
    async (runtimeFilters = {}) => {
      try {
        setLoading(true);
        setError(null);

        const headers = await getAuthHeaders();

        // Runtime filters override hook configuration.
        const runtimeDataFilters =
          runtimeFilters.filters || {};

        const runtimeSort =
          runtimeFilters.sort || {};

        const runtimePagination =
          runtimeFilters.pagination || {};

        // ----------------------------------------------------
        // MERGE DATA FILTERS
        // ----------------------------------------------------

        const mergedDataFilters = {
          ...dataFilters,
          ...runtimeDataFilters,
        };

        if (
          category !== undefined &&
          category !== null &&
          mergedDataFilters["data.category"] === undefined
        ) {
          mergedDataFilters["data.category"] = category;
        }

        if (
          status !== undefined &&
          status !== null &&
          mergedDataFilters["data.status"] === undefined
        ) {
          mergedDataFilters["data.status"] = status;
        }

        // ----------------------------------------------------
        // MERGE SORT
        // ----------------------------------------------------

        const mergedSort = {
          ...sort,
          ...runtimeSort,
        };

        // ----------------------------------------------------
        // MERGE PAGINATION
        // ----------------------------------------------------

        const mergedPagination = {
          ...paginationConfig,
          ...runtimePagination,
        };

        // ----------------------------------------------------
        // BUILD QUERY PARAMS
        // ----------------------------------------------------

        const params = {
          ...(currentUserEmail && {
            email: currentUserEmail,
          }),

          ...(type && { type }),

          ...extraFilters,

          ...Object.fromEntries(
            Object.entries(runtimeFilters).filter(
              ([key]) =>
                ![
                  "filters",
                  "sort",
                  "pagination",
                  "type",
                ].includes(key)
            )
          ),
        };

        // Send filters only when they contain values.
        if (isNonEmptyObject(mergedDataFilters)) {
          params.filters = safeJSONStringify(
            mergedDataFilters
          );
        }

        // Send sort only when configured.
        if (isNonEmptyObject(mergedSort)) {
          params.sort = safeJSONStringify(mergedSort);
        }

        // IMPORTANT:
        // Do not send empty pagination objects.
        if (isNonEmptyObject(mergedPagination)) {
          params.pagination = safeJSONStringify(
            mergedPagination
          );
        }

        // ----------------------------------------------------
        // REQUEST
        // ----------------------------------------------------

        const response = await axios.get(
          ASSETS_API_URL,
          {
            params,
            headers,
          }
        );

        const result = normalizeGetResponse(response.data);

        setAssets(result.items);
        setPagination(result.pagination);

        return result.items;
      } catch (err) {
        console.error("GET ASSETS ERROR:", err);
        setError(err);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [
      currentUserEmail,
      type,
      category,
      status,
      safeJSONStringify(dataFilters),
      safeJSONStringify(sort),
      safeJSONStringify(paginationConfig),
      safeJSONStringify(extraFilters),
    ]
  );

  // ==========================================================
  // CREATE ASSET
  // ==========================================================

  const createAsset = useCallback(
    async (payload) => {
      if (!currentUserUid) {
        throw new Error(
          "Authentication required. Please sign in."
        );
      }

      try {
        const formData = createAssetFormData(payload);

        if (currentUserEmail && !formData.has("email")) {
          formData.append("email", currentUserEmail);
        }

        // Attach associated business profile ID.
        if (
          type !== "isp_business_profile" &&
          businessProfileId
        ) {
          const existingData = formData.get("data");

          let parsedPayload = {};

          try {
            parsedPayload = existingData
              ? JSON.parse(existingData)
              : {};
          } catch {
            parsedPayload = {
              raw: existingData,
            };
          }

          if (
            parsedPayload.data &&
            typeof parsedPayload.data === "object" &&
            !Array.isArray(parsedPayload.data)
          ) {
            parsedPayload.data.businessProfileId =
              businessProfileId;
          } else {
            parsedPayload.businessProfileId =
              businessProfileId;
          }

          formData.set(
            "data",
            JSON.stringify(parsedPayload)
          );
        }

        setLoading(true);
        setError(null);

        const headers = await getAuthHeaders();

        const response = await axios.post(
          ASSETS_API_URL,
          formData,
          { headers }
        );

        const newAsset = normalizeAsset(response.data);

        setAssets((previous) => [
          newAsset,
          ...previous,
        ]);

        return newAsset;
      } catch (err) {
        console.error("CREATE ASSET ERROR:", err);
        setError(err);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [
      currentUserUid,
      currentUserEmail,
      type,
      businessProfileId,
    ]
  );

  // ==========================================================
  // UPDATE ASSET
  // ==========================================================

  const updateAsset = useCallback(
    async (id, payload) => {
      if (!currentUserUid) {
        throw new Error(
          "Authentication required. Please sign in."
        );
      }

      if (!id) {
        throw new Error("Asset ID is required.");
      }

      try {
        const formData = createAssetFormData(payload);

        if (currentUserEmail && !formData.has("email")) {
          formData.append("email", currentUserEmail);
        }

        setLoading(true);
        setError(null);

        const headers = await getAuthHeaders();

        const response = await axios.patch(
          `${ASSETS_API_URL}/${encodeURIComponent(id)}`,
          formData,
          {
            params: currentUserEmail
              ? { email: currentUserEmail }
              : {},
            headers,
          }
        );

        const updatedAsset = normalizeAsset(response.data);

        setAssets((previous) =>
          previous.map((item) =>
            String(getAssetId(item)) === String(id)
              ? updatedAsset
              : item
          )
        );

        return updatedAsset;
      } catch (err) {
        console.error("UPDATE ASSET ERROR:", err);
        setError(err);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [
      currentUserUid,
      currentUserEmail,
      getAssetId,
    ]
  );

  // ==========================================================
  // DELETE ASSET
  // ==========================================================

  const deleteAsset = useCallback(
    async (id) => {
      if (!currentUserUid) {
        throw new Error(
          "Authentication required. Please sign in."
        );
      }

      if (!id) {
        throw new Error("Asset ID is required.");
      }

      try {
        setLoading(true);
        setError(null);

        const headers = await getAuthHeaders();

        await axios.delete(
          `${ASSETS_API_URL}/${encodeURIComponent(id)}`,
          {
            params: currentUserEmail
              ? { email: currentUserEmail }
              : {},
            headers,
          }
        );

        setAssets((previous) =>
          previous.filter(
            (item) =>
              String(getAssetId(item)) !== String(id)
          )
        );

        return true;
      } catch (err) {
        console.error("DELETE ASSET ERROR:", err);
        setError(err);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [
      currentUserUid,
      currentUserEmail,
      getAssetId,
    ]
  );

  // ==========================================================
  // INITIAL FETCH
  // ==========================================================

  useEffect(() => {
    if (authLoading) return;

    getAssets().catch(() => {
      // Error is already stored in hook state.
    });
  }, [authLoading, getAssets]);

  // ==========================================================
  // DERIVED DATA
  // ==========================================================

  const activeProfile = useMemo(
    () =>
      type === "isp_business_profile"
        ? assets[0] || null
        : null,
    [assets, type]
  );

  const profileId = useMemo(
    () =>
      type === "isp_business_profile"
        ? getAssetId(activeProfile)
        : businessProfileId,
    [
      activeProfile,
      businessProfileId,
      type,
      getAssetId,
    ]
  );

  // ==========================================================
  // RETURN
  // ==========================================================

  return {
    assets,
    activeProfile,
    profileId,

    loading: loading || authLoading,
    error,

    pagination,

    getAssets,
    createAsset,
    updateAsset,
    deleteAsset,
  };
};

export default useAssets;
