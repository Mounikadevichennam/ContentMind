// Owner: Manohar. Purpose: provide the frontend API client with JWT auth.

import axios from "axios";

// ------------------------------------
// Auth Session Helpers
// ------------------------------------

export const TOKEN_KEY = "contentmind_token";
export const USER_KEY = "contentmind_user";

export const getAuthToken = () => localStorage.getItem(TOKEN_KEY);

export const saveAuthSession = (token, user) => {
  if (!token || !user || typeof user !== "object") {
    throw new Error("Invalid authentication response from server.");
  }
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
};

export const clearAuthSession = () => {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
};

export const hasAuthSession = () => {
  try {
    const token = localStorage.getItem(TOKEN_KEY);
    const rawUser = localStorage.getItem(USER_KEY);
    if (!token || !rawUser) return false;
    const parsed = JSON.parse(rawUser);
    return Boolean(parsed && typeof parsed === "object" && !Array.isArray(parsed));
  } catch {
    return false;
  }
};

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
// Request Interceptor (Attach JWT)
// ------------------------------------

api.interceptors.request.use((config) => {
  const token = getAuthToken();
  if (token) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ------------------------------------
// Response Interceptor
// ------------------------------------

api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const status = error.response?.status;
    const url = error.config?.url || "";
    const isAuthFormRoute =
      url.includes("/api/auth/login") ||
      url.includes("/api/auth/register") ||
      url.includes("/api/auth/forgot-password") ||
      url.includes("/api/auth/reset-password");

    if (status === 401 && !isAuthFormRoute) {
      clearAuthSession();
      if (
        typeof window !== "undefined" &&
        window.location.pathname !== "/login" &&
        window.location.pathname !== "/register"
      ) {
        window.location.replace("/login");
      }
    }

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

export const getCurrentUser = async () => {
  return api.get("/api/auth/me");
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

export const getBrands = async () => {
  return api.get("/api/brands/");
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