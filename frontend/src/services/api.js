// Owner: Manohar. Purpose: provide the frontend API client.

import axios from "axios";

// ------------------------------------
// API Configuration
// ------------------------------------

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  import.meta.env.VITE_API_URL ||
  "http://127.0.0.1:8000";

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 60000,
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
// Auth APIs
// ------------------------------------

export const registerUser = async (userData) => {
  return api.post("/api/auth/register", userData);
};

export const loginUser = async (credentials) => {
  return api.post("/api/auth/login", credentials);
};

export const forgotPassword = async (email) => {
  return api.post("/api/auth/forgot-password", { email });
};

export const resetPassword = async ({ email, otp, new_password }) => {
  return api.post("/api/auth/reset-password", {
    email,
    otp,
    new_password,
  });
};

// ------------------------------------
// Brand APIs
// ------------------------------------

export const createBrand = async (brandData) => {
  return api.post("/api/brands/", brandData);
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
    `/api/campaigns/upload/${encodeURIComponent(brandId)}`,
    formData
  );
};

export const getCampaigns = async (brandId) => {
  return api.get(`/api/campaigns/${encodeURIComponent(brandId)}`);
};

// ------------------------------------
// Hindsight Memory APIs
// ------------------------------------

export const getMemoryInsights = async (brandId) => {
  return api.get(`/api/memory/insights/${encodeURIComponent(brandId)}`);
};

// ------------------------------------
// AI Content Generation API
// ------------------------------------

export const generateContent = async (contentData) => {
  const { brand_id, ...payload } = contentData;
  return api.post(
    `/api/generate/post/${encodeURIComponent(brand_id)}`,
    payload
  );
};

// ------------------------------------
// Default Export
// ------------------------------------

export default api;