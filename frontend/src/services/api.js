
// Owner: Manohar. Purpose: provide the frontend API client.

import axios from "axios";

// ------------------------------------
// API Configuration
// ------------------------------------

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  import.meta.env.VITE_API_URL ||
  "http://localhost:8000";

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    Accept: "application/json",
  },
});

// ------------------------------------
// Response Interceptor
// ------------------------------------

api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const message =
      error.response?.data?.detail ||
      error.response?.data?.message ||
      error.message ||
      "Something went wrong. Please try again.";

    console.error("API Error:", message);

    return Promise.reject(
      new Error(
        typeof message === "string"
          ? message
          : JSON.stringify(message)
      )
    );
  }
);

// ------------------------------------
// Brand APIs
// ------------------------------------

export const createBrand = async (brandData) => {
  return api.post("/api/brands", brandData);
};

export const getLatestBrand = async () => {
  return api.get("/api/brands/latest");
};

// ------------------------------------
// Campaign APIs
// ------------------------------------

export const uploadCampaignCSV = async (brandId, file) => {
  const formData = new FormData();
  formData.append("file", file);

  return api.post(
    `/api/campaigns/upload?brand_id=${encodeURIComponent(brandId)}`,
    formData
  );
};

export const getCampaigns = async (brandId) => {
  return api.get(`/api/campaigns/${brandId}`);
};

// ------------------------------------
// Hindsight Memory APIs
// ------------------------------------

export const getMemoryInsights = async (brandId) => {
  return api.get(`/api/memory/insights/${brandId}`);
};

// ------------------------------------
// AI Content Generation API
// ------------------------------------

export const generateContent = async (contentData) => {
  return api.post("/api/content/generate", contentData);
};

// ------------------------------------
// Default Export
// ------------------------------------

export default api;
