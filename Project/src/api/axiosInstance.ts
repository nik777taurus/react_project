import axios from "axios";

const baseURL =
  process.env.REACT_APP_API_URL || "https://cinemaguide.skillbox.cc";

const FORCE_MOCKS = process.env.REACT_APP_FORCE_MOCKS === "true";

export const axiosInstance = axios.create({
  baseURL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

if (FORCE_MOCKS) {
  axiosInstance.interceptors.request.use((config) => {
    return Promise.reject({
      code: "ERR_NETWORK",
      message: "Forced mock mode",
      config,
    });
  });
}

type UnauthorizedHandler = () => void;
let onUnauthorized: UnauthorizedHandler | null = null;

export const setUnauthorizedHandler = (handler: UnauthorizedHandler) => {
  onUnauthorized = handler;
};

axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const url = error?.config?.url || "";
    const hasMockUser = Boolean(localStorage.getItem("mockUser"));

    if (status === 401 && !url.includes("/profile") && !hasMockUser) {
      onUnauthorized?.();
    }

    return Promise.reject(error);
  },
);
