"use client";

import { useState } from "react";
import axios from "axios";
import { PAYMENT_INIT_URL, getAuthHeaders } from "./config";

const usePayment = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const initPayment = async ({ items, customer }) => {
    if (!Array.isArray(items) || items.length === 0) {
      throw new Error("Payment items are required.");
    }

    try {
      setLoading(true);
      setError(null);

      const headers = await getAuthHeaders();
      const response = await axios.post(
        PAYMENT_INIT_URL,
        {
          items,
          customer,
        },
        { headers }
      );

      return response.data;
    } catch (err) {
      console.error("INIT PAYMENT ERROR:", err);
      setError(err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return {
    initPayment,
    loading,
    error,
  };
};

export default usePayment;
