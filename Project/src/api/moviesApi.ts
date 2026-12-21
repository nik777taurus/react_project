import { axiosInstance } from "./axiosInstance";
import { Movie } from "../types";

interface MoviesQuery {
  count?: number;
  page?: number;
  genre?: string;
  title?: string;
}

const MOCK_MOVIES_URL = "/mock/movies.json";
const MOCK_TOP10_URL = "/mock/top10.json";

let mockMoviesCache: Movie[] | null = null;
let mockTop10Cache: Movie[] | null = null;

const isPrismaErrorInResponse = (data: unknown): boolean => {
  if (!data || typeof data !== "object" || Array.isArray(data)) return false;
  const obj = data as Record<string, unknown>;
  return obj.code === "P1001" || obj.name === "PrismaClientKnownRequestError";
};

const loadMockMovies = async (): Promise<Movie[]> => {
  if (mockMoviesCache && mockMoviesCache.length > 0) return mockMoviesCache;
  try {
    const response = await fetch(MOCK_MOVIES_URL);
    if (!response.ok) throw new Error("Mock fetch failed");
    const data = (await response.json()) as Movie[];
    if (data.length > 0) mockMoviesCache = data;
    return data;
  } catch (error) {
    console.warn("Не удалось загрузить моки movies:", error);
    return [];
  }
};

const loadMockTop10 = async (): Promise<Movie[]> => {
  if (mockTop10Cache && mockTop10Cache.length > 0) return mockTop10Cache;
  try {
    const response = await fetch(MOCK_TOP10_URL);
    if (!response.ok) throw new Error("Mock fetch failed");
    const data = (await response.json()) as Movie[];
    if (data.length > 0) mockTop10Cache = data;
    return data;
  } catch (error) {
    console.warn("Не удалось загрузить моки top10:", error);
    return [];
  }
};

const isApiError = (error: unknown): boolean => {
  if (!error || typeof error !== "object") return false;
  const err = error as { response?: { data?: unknown; status?: number } };
  const data = err.response?.data;
  if (
    data &&
    typeof data === "object" &&
    (data as { code?: string }).code === "P1001"
  ) {
    return true;
  }
  return true;
};

const extractMovies = (data: unknown): Movie[] => {
  if (Array.isArray(data)) return data as Movie[];
  if (data && typeof data === "object") {
    const obj = data as Record<string, unknown>;
    if (Array.isArray(obj.movies)) return obj.movies as Movie[];
    if (Array.isArray(obj.data)) return obj.data as Movie[];
    if (Array.isArray(obj.results)) return obj.results as Movie[];
  }
  return [];
};

const extractMovie = (data: unknown): Movie | null => {
  if (!data || typeof data !== "object") return null;
  const obj = data as Record<string, unknown>;
  if (typeof obj.id === "number" && typeof obj.title === "string") {
    return obj as unknown as Movie;
  }
  if (obj.movie && typeof obj.movie === "object")
    return extractMovie(obj.movie);
  if (obj.data && typeof obj.data === "object") return extractMovie(obj.data);
  return null;
};

const logFallback = (method: string, error: unknown) => {
  if (isApiError(error)) {
    console.warn(`[${method}] БД API недоступна (P1001). Используем моки.`);
  } else {
    console.warn(`[${method}] Ошибка API. Используем моки:`, error);
  }
};

export const moviesApi = {
  async getMovies({
    count = 10,
    page = 1,
    genre,
    title,
  }: MoviesQuery = {}): Promise<Movie[]> {
    try {
      const params: Record<string, string | number> = { count, page };
      if (genre) params.genre = genre;
      if (title) params.title = title;
      const { data } = await axiosInstance.get("/movie", { params });

      if (isPrismaErrorInResponse(data)) {
        console.warn(
          "[getMovies] API вернул P1001 (статус 200). Используем моки.",
        );
        throw new Error("Prisma error in response");
      }

      const movies = extractMovies(data);
      if (movies.length === 0) {
        console.warn("[getMovies] API вернул пустой список. Используем моки.");
        throw new Error("Empty API response");
      }
      return movies;
    } catch (error) {
      logFallback("getMovies", error);
      const mocks = await loadMockMovies();
      let filtered = mocks;
      if (genre) {
        filtered = filtered.filter((m) =>
          m.genres?.some((g) => g.toLowerCase() === genre.toLowerCase()),
        );
      }
      if (title) {
        const q = title.toLowerCase();
        filtered = filtered.filter(
          (m) =>
            m.title.toLowerCase().includes(q) ||
            m.searchL.toLowerCase().includes(q),
        );
      }
      const start = (page - 1) * count;
      return filtered.slice(start, start + count);
    }
  },

  async getTopMovies(): Promise<Movie[]> {
    try {
      const { data } = await axiosInstance.get("/movie/top10");

      if (isPrismaErrorInResponse(data)) {
        console.warn(
          "[getTopMovies] API вернул P1001 (статус 200). Используем моки.",
        );
        throw new Error("Prisma error in response");
      }

      const movies = extractMovies(data);
      if (movies.length === 0) {
        console.warn(
          "[getTopMovies] API вернул пустой список. Используем моки.",
        );
        throw new Error("Empty API response");
      }
      return movies;
    } catch (error) {
      logFallback("getTopMovies", error);
      return await loadMockTop10();
    }
  },

  async getMovieById(id: number | string): Promise<Movie> {
    try {
      const { data } = await axiosInstance.get(`/movie/${id}`);

      if (isPrismaErrorInResponse(data)) {
        console.warn(
          "[getMovieById] API вернул P1001 (статус 200). Используем моки.",
        );
        throw new Error("Prisma error in response");
      }

      const movie = extractMovie(data);
      if (!movie) throw new Error("Movie not found in API response");
      return movie;
    } catch (error) {
      logFallback("getMovieById", error);
      const mocks = await loadMockMovies();
      const movie = mocks.find((m) => String(m.id) === String(id));
      if (!movie) throw new Error("Movie not found in mocks");
      return movie;
    }
  },

  async getRandomMovie(): Promise<Movie> {
    try {
      const { data } = await axiosInstance.get("/movie/random");

      if (isPrismaErrorInResponse(data)) {
        console.warn(
          "[getRandomMovie] API вернул P1001 (статус 200). Используем моки.",
        );
        throw new Error("Prisma error in response");
      }

      const movie = extractMovie(data);
      if (!movie) throw new Error("Movie not found in API response");
      return movie;
    } catch (error) {
      logFallback("getRandomMovie", error);
      const mocks = await loadMockMovies();
      if (mocks.length === 0) throw new Error("No mocks available");
      return mocks[Math.floor(Math.random() * mocks.length)];
    }
  },

  async getGenres(): Promise<string[]> {
    try {
      const { data } = await axiosInstance.get("/movie/genres");

      if (isPrismaErrorInResponse(data)) {
        console.warn(
          "[getGenres] API вернул P1001 (статус 200). Используем хардкод.",
        );
        throw new Error("Prisma error in response");
      }

      if (Array.isArray(data)) return data as string[];
      if (data && typeof data === "object") {
        const obj = data as Record<string, unknown>;
        if (Array.isArray(obj.genres)) return obj.genres as string[];
      }
      throw new Error("Invalid genres response");
    } catch (error) {
      logFallback("getGenres", error);
      return [
        "history",
        "horror",
        "scifi",
        "stand-up",
        "fantasy",
        "drama",
        "mystery",
        "family",
        "comedy",
        "romance",
        "music",
        "crime",
        "tv-movie",
        "documentary",
        "action",
        "thriller",
        "western",
        "animation",
        "war",
        "adventure",
      ];
    }
  },
};
