"use client";

import { AuthContext } from "@/Auth/context/AuthContext";
import axios from "axios";
import {
  useState,
  useEffect,
  useContext,
  useCallback,
  useMemo,
  useRef,
} from "react";

import {
  ASSETS_API_URL,
  getAuthHeaders,
} from "./config";

// ============================================================
// HELPERS
// ============================================================

const getAssetId = (asset) => asset?.id || asset?._id || null;

const normalizeAsset = (item) => {
  if (!item || typeof item !== "object") return item;

  return {
    ...item,
    id: item.id || item._id || null,
    _id: item._id || item.id || null,
    data: item.data || {},
  };
};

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

const safeJSONStringify = (value, fallback = "{}") => {
  try {
    return JSON.stringify(value ?? {});
  } catch {
    return fallback;
  }
};

const isNonEmptyObject = (value) =>
  value &&
  typeof value === "object" &&
  !Array.isArray(value) &&
  Object.keys(value).length > 0;

const normalizeGetResponse = (responseData) => {
  if (Array.isArray(responseData)) {
    return {
      items: responseData.map(normalizeAsset),
      pagination: null,
    };
  }

  if (responseData && typeof responseData === "object") {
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
//
// Options (all optional):
//   type, category, status, filters, sort, pagination
//   autoFetch      (default true)  - fetch the list on mount
//   loadProfileId  (default true)  - look up the user's business
//                                    profile id in the background
// ============================================================

const useAssets = (filters = {}) => {
  // ==========================================================
  // STABILIZE CONFIGURATION
  // ==========================================================

  const filtersKey = safeJSONStringify(filters);

  // Only changes when the *content* of `filters` changes.
  const stabilizedFilters = useMemo(
    () =>
      typeof filters === "object" && filters !== null
        ? filters
        : {},
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [filtersKey]
  );

  const {
    type,
    autoFetch = true,
    loadProfileId = true,
  } = stabilizedFilters;

  const { user, loading: authLoading } = useContext(AuthContext);

  const currentUserUid = user?.uid || null;
  const currentUserEmail =
    user?.email?.toLowerCase().trim() || null;

  // ==========================================================
  // STATE
  // ==========================================================

  const [assets, setAssets] = useState([]);
  const [businessProfileId, setBusinessProfileId] =
    useState(null);

  const [isFetching, setIsFetching] = useState(false);
  const [mutationCount, setMutationCount] = useState(0);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState(null);

  // Used to ignore responses from outdated requests.
  const requestIdRef = useRef(0);

  const isMutating = mutationCount > 0;

  const beginMutation = () =>
    setMutationCount((count) => count + 1);

  const endMutation = () =>
    setMutationCount((count) => Math.max(0, count - 1));

  // ==========================================================
  // BACKGROUND BUSINESS PROFILE LOOKUP
  // ==========================================================

  useEffect(() => {
    let cancelled = false;

    const fetchProfileId = async () => {
      if (
        !currentUserUid ||
        !loadProfileId ||
        type === "isp_business_profile"
      ) {
        setBusinessProfileId(null);
        return;
      }

      try {
        const headers = await getAuthHeaders();

        const response = await axios.get(ASSETS_API_URL, {
          params: { type: "isp_business_profile" },
          headers,
        });

        const result = normalizeGetResponse(response.data);

        // Prefer the profile the user owns over one shared with them.
        const ownProfile =
          result.items.find(
            (item) => item.ownerId === currentUserUid
          ) ||
          result.items[0] ||
          null;

        if (!cancelled) {
          setBusinessProfileId(getAssetId(ownProfile));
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
  }, [currentUserUid, authLoading, type, loadProfileId]);

  // ==========================================================
  // GET ASSETS
  // ==========================================================

  const getAssets = useCallback(
    async (runtimeFilters = {}) => {
      const requestId = ++requestIdRef.current;

      try {
        setIsFetching(true);
        setError(null);

        const headers = await getAuthHeaders();

        const {
          type: configType,
          category,
          status,
          filters: dataFilters = {},
          sort = {},
          pagination: paginationConfig = {},
          // Hook-only options, never sent to the server.
          // eslint-disable-next-line no-unused-vars
          autoFetch: _autoFetch,
          // eslint-disable-next-line no-unused-vars
          loadProfileId: _loadProfileId,
          ...extraFilters
        } = stabilizedFilters;

        // Runtime filters override hook configuration.
        const runtimeDataFilters = runtimeFilters.filters || {};
        const runtimeSort = runtimeFilters.sort || {};
        const runtimePagination = runtimeFilters.pagination || {};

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

        const mergedSort = { ...sort, ...runtimeSort };

        const mergedPagination = {
          ...paginationConfig,
          ...runtimePagination,
        };

        // ----------------------------------------------------
        // BUILD QUERY PARAMS
        // ----------------------------------------------------

        const params = {
          ...extraFilters,

          ...Object.fromEntries(
            Object.entries(runtimeFilters).filter(
              ([key]) =>
                ![
                  "filters",
                  "sort",
                  "pagination",
                  "type",
                  "autoFetch",
                  "loadProfileId",
                ].includes(key)
            )
          ),

          // Applied last so callers cannot override the hook's type.
          ...(configType && { type: configType }),
        };

        if (isNonEmptyObject(mergedDataFilters)) {
          params.filters = safeJSONStringify(mergedDataFilters);
        }

        if (isNonEmptyObject(mergedSort)) {
          params.sort = safeJSONStringify(mergedSort);
        }

        // Do not send empty pagination objects.
        if (isNonEmptyObject(mergedPagination)) {
          params.pagination = safeJSONStringify(mergedPagination);
        }

        // ----------------------------------------------------
        // REQUEST
        // ----------------------------------------------------

        const response = await axios.get(ASSETS_API_URL, {
          params,
          headers,
        });

        const result = normalizeGetResponse(response.data);

        // Ignore the response if a newer request has started.
        if (requestId === requestIdRef.current) {
          setAssets(result.items);
          setPagination(result.pagination);
        }

        return result.items;
      } catch (err) {
        console.error("GET ASSETS ERROR:", err);

        if (requestId === requestIdRef.current) {
          setError(err);
        }

        throw err;
      } finally {
        if (requestId === requestIdRef.current) {
          setIsFetching(false);
        }
      }
    },
    [stabilizedFilters, currentUserUid]
  );

  // ==========================================================
  // CREATE ASSET
  // ==========================================================

  const createAsset = useCallback(
    async (payload) => {
      if (!currentUserUid) {
        throw new Error("Authentication required. Please sign in.");
      }

      try {
        const formData = createAssetFormData(payload);

        // Hint for the server. The server validates it and prefers
        // the user's own business profile, so this is not trusted.
        if (
          type !== "isp_business_profile" &&
          businessProfileId
        ) {
          const existingData = formData.get("data");

          if (typeof existingData === "string") {
            try {
              const parsedPayload = JSON.parse(existingData);

              if (
                parsedPayload &&
                typeof parsedPayload === "object" &&
                parsedPayload.data &&
                typeof parsedPayload.data === "object" &&
                !Array.isArray(parsedPayload.data)
              ) {
                parsedPayload.data.businessProfileId =
                  businessProfileId;

                formData.set(
                  "data",
                  JSON.stringify(parsedPayload)
                );
              }
            } catch {
              // Leave the payload untouched if it is not valid JSON.
            }
          }
        }

        beginMutation();
        setError(null);

        const headers = await getAuthHeaders();

        const response = await axios.post(
          ASSETS_API_URL,
          formData,
          { headers }
        );

        const newAsset = normalizeAsset(response.data);

        // Only add the new item locally when it would really appear
        // in this list. Otherwise refetch (if this hook loads a list).
        const hasListConfig =
          isNonEmptyObject(stabilizedFilters.filters) ||
          isNonEmptyObject(stabilizedFilters.sort) ||
          isNonEmptyObject(stabilizedFilters.pagination) ||
          (stabilizedFilters.category !== undefined &&
            stabilizedFilters.category !== null) ||
          (stabilizedFilters.status !== undefined &&
            stabilizedFilters.status !== null);

        const matchesType =
          !type || type === "all" || newAsset?.type === type;

        if (!hasListConfig && matchesType) {
          setAssets((previous) => [newAsset, ...previous]);
        } else if (autoFetch) {
          getAssets().catch(() => {
            // Error is already stored in hook state.
          });
        }

        return newAsset;
      } catch (err) {
        console.error("CREATE ASSET ERROR:", err);
        setError(err);
        throw err;
      } finally {
        endMutation();
      }
    },
    [
      currentUserUid,
      type,
      autoFetch,
      businessProfileId,
      stabilizedFilters,
      getAssets,
    ]
  );

  // ==========================================================
  // UPDATE ASSET
  // ==========================================================

  const updateAsset = useCallback(
    async (id, payload) => {
      if (!currentUserUid) {
        throw new Error("Authentication required. Please sign in.");
      }

      if (!id) {
        throw new Error("Asset ID is required.");
      }

      try {
        const formData = createAssetFormData(payload);

        beginMutation();
        setError(null);

        const headers = await getAuthHeaders();

        const response = await axios.patch(
          `${ASSETS_API_URL}/${encodeURIComponent(id)}`,
          formData,
          { headers }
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
        endMutation();
      }
    },
    [currentUserUid]
  );

  // ==========================================================
  // DELETE ASSET
  // ==========================================================

  const deleteAsset = useCallback(
    async (id) => {
      if (!currentUserUid) {
        throw new Error("Authentication required. Please sign in.");
      }

      if (!id) {
        throw new Error("Asset ID is required.");
      }

      try {
        beginMutation();
        setError(null);

        const headers = await getAuthHeaders();

        await axios.delete(
          `${ASSETS_API_URL}/${encodeURIComponent(id)}`,
          { headers }
        );

        setAssets((previous) =>
          previous.filter(
            (item) => String(getAssetId(item)) !== String(id)
          )
        );

        return true;
      } catch (err) {
        console.error("DELETE ASSET ERROR:", err);
        setError(err);
        throw err;
      } finally {
        endMutation();
      }
    },
    [currentUserUid]
  );

  // ==========================================================
  // INITIAL FETCH
  // ==========================================================

  useEffect(() => {
    if (authLoading || !autoFetch) return;

    getAssets().catch(() => {
      // Error is already stored in hook state.
    });
  }, [authLoading, autoFetch, getAssets]);

  // ==========================================================
  // DERIVED DATA
  // ==========================================================

  const activeProfile = useMemo(() => {
    if (type !== "isp_business_profile") return null;

    // Prefer the profile the user owns.
    return (
      assets.find((item) => item.ownerId === currentUserUid) ||
      assets[0] ||
      null
    );
  }, [assets, type, currentUserUid]);

  const profileId = useMemo(
    () =>
      type === "isp_business_profile"
        ? getAssetId(activeProfile)
        : businessProfileId,
    [activeProfile, businessProfileId, type]
  );

  // ==========================================================
  // RETURN
  // ==========================================================

  return {
    assets,
    activeProfile,
    profileId,

    // Combined flag, same meaning as before.
    loading: isFetching || isMutating || authLoading,

    // New, finer-grained flags (optional to use).
    isFetching,
    isMutating,

    error,
    pagination,

    getAssets,
    createAsset,
    updateAsset,
    deleteAsset,
  };
};

export default useAssets;
