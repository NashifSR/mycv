
import { auth } from "@/Auth/lib/firebase";

// ============================================================
// API BASE URL
// ============================================================

const configuredUrl = process.env.NEXT_PUBLIC_API_BASE_URL;

if (!configuredUrl) {
  throw new Error(
    "NEXT_PUBLIC_API_BASE_URL is missing. Check your .env.local file."
  );
}

let API_BASE_HOST;

try {
  const parsedUrl = new URL(configuredUrl);

  if (!["http:", "https:"].includes(parsedUrl.protocol)) {
    throw new Error("Invalid API URL protocol.");
  }

  // Always use the origin, without endpoint paths or trailing slashes.
  API_BASE_HOST = parsedUrl.origin;
} catch (error) {
  throw new Error(
    `Invalid NEXT_PUBLIC_API_BASE_URL: ${configuredUrl}. ${error.message}`
  );
}

export const API_BASE_URL = API_BASE_HOST;

// ============================================================
// API ENDPOINTS
// ============================================================

// Universal Assets
export const ASSETS_API_URL =
  `${API_BASE_HOST}/api/assets/data`;

// Payments
export const PAYMENT_INIT_URL =
  `${API_BASE_HOST}/api/payment/init`;

export const PAYMENT_STATUS_URL = (tranId) =>
  `${API_BASE_HOST}/api/payment/status/${encodeURIComponent(tranId)}`;

export const MY_PURCHASES_URL =
  `${API_BASE_HOST}/api/payment/my-purchases`;

// ============================================================
// FIREBASE AUTHENTICATION HEADERS
// ============================================================

/**
 * Returns headers containing the current Firebase ID token.
 *
 * Automatically refreshes expired Firebase tokens.
 *
 * Usage:
 *
 * const headers = await getAuthHeaders();
 *
 * axios.get(url, { headers });
 */
export const getAuthHeaders = async (customHeaders = {}) => {
  const headers = { ...customHeaders };

  const currentUser = auth?.currentUser;

  // Allow public requests without authentication.
  if (!currentUser) {
    return headers;
  }

  try {
    const idToken = await currentUser.getIdToken();

    if (!idToken) {
      throw new Error("Firebase returned an empty authentication token.");
    }

    headers.Authorization = `Bearer ${idToken}`;

    return headers;
  } catch (error) {
    console.error(
      "Firebase authentication token retrieval failed:",
      error
    );

    throw error;
  }
};
