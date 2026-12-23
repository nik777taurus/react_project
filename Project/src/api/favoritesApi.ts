import { axiosInstance } from "./axiosInstance";
import { Movie } from "../types";

const MOCK_FAVORITES_KEY = "mockFavorites";
const MOCK_MOVIES_URL = "/mock/movies.json";

const isPrismaErrorInResponse = (data: unknown): boolean => {
  if (!data || typeof data !== "object" || Array.isArray(data)) return false;
  const obj = data as Record<string, unknown>;
  return obj.code === "P1001" || obj.name === "PrismaClientKnownRequestError";
};

const shouldFallback = (error: unknown): boolean => {
  if (!error || typeof error !== "object") return false;
  const err = error as {
    response?: { status?: number; data?: unknown };
    code?: string;
  };
  if (err.code === "ERR_NETWORK") return true;
  if (err.response && isPrismaErrorInResponse(err.response.data)) return true;
  if (err.response?.status && err.response.status >= 500) return true;
  return false;
};

const getMockFavoriteIds = (): number[] => {
  try {
    const raw = localStorage.getItem(MOCK_FAVORITES_KEY);
    return raw ? (JSON.parse(raw) as number[]) : [];
  } catch {
    return [];
  }
};

const saveMockFavoriteIds = (ids: number[]) => {
  localStorage.setItem(MOCK_FAVORITES_KEY, JSON.stringify(ids));
};

const loadMockFavorites = async (): Promise<Movie[]> => {
  const ids = getMockFavoriteIds();
  if (ids.length === 0) return [];
  try {
    const response = await fetch(MOCK_MOVIES_URL);
    if (!response.ok) throw new Error("Mock fetch failed");
    const movies = (await response.json()) as Movie[];
    return movies.filter((m) => ids.includes(m.id));
  } catch (error) {
    console.warn(
      "[favoritesApi.loadMockFavorites] Не удалось загрузить моки:",
      error,
    );
    return [];
  }
};

const clearMockFavorites = () => {
  localStorage.removeItem(MOCK_FAVORITES_KEY);
};

export const favoritesApi = {
  async getFavorites(): Promise<Movie[]> {
    try {
      const { data } = await axiosInstance.get<Movie[]>("/favorites");

      if (isPrismaErrorInResponse(data)) {
        throw new Error("Prisma error in response");
      }

      clearMockFavorites();
      return data;
    } catch (error) {
      const err = error as { response?: { status?: number } };
      if (err.response?.status === 401) {
        return await loadMockFavorites();
      }
      if (!shouldFallback(error)) {
        throw error;
      }
      console.warn(
        "[favoritesApi.getFavorites] БД API недоступна. Загружаем из моков.",
        error,
      );
      return await loadMockFavorites();
    }
  },

  async addFavorite(movieId: number): Promise<void> {
    try {
      const body = new URLSearchParams();
      body.append("id", String(movieId));
      const { data } = await axiosInstance.post("/favorites", body, {
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
      });

      if (isPrismaErrorInResponse(data)) {
        throw new Error("Prisma error in response");
      }
    } catch (error) {
      const err = error as { response?: { status?: number } };
      if (err.response?.status === 401) {
        console.warn(
          "[favoritesApi.addFavorite] 401. Сохраняем в localStorage (мок-режим).",
          error,
        );
        const ids = getMockFavoriteIds();
        if (!ids.includes(movieId)) {
          saveMockFavoriteIds([...ids, movieId]);
        }
        return;
      }
      if (!shouldFallback(error)) {
        throw error;
      }
      console.warn(
        "[favoritesApi.addFavorite] БД API недоступна. Сохраняем в localStorage.",
        error,
      );
      const ids = getMockFavoriteIds();
      if (!ids.includes(movieId)) {
        saveMockFavoriteIds([...ids, movieId]);
      }
    }
  },

  async removeFavorite(movieId: number): Promise<void> {
    try {
      const { data } = await axiosInstance.delete(`/favorites/${movieId}`);

      if (isPrismaErrorInResponse(data)) {
        throw new Error("Prisma error in response");
      }
    } catch (error) {
      const err = error as { response?: { status?: number } };
      if (err.response?.status === 401) {
        console.warn(
          "[favoritesApi.removeFavorite] 401. Удаляем из localStorage (мок-режим).",
          error,
        );
        const ids = getMockFavoriteIds().filter((id) => id !== movieId);
        saveMockFavoriteIds(ids);
        return;
      }
      if (!shouldFallback(error)) {
        throw error;
      }
      console.warn(
        "[favoritesApi.removeFavorite] БД API недоступна. Удаляем из localStorage.",
        error,
      );
      const ids = getMockFavoriteIds().filter((id) => id !== movieId);
      saveMockFavoriteIds(ids);
    }
  },
};

export { clearMockFavorites };
