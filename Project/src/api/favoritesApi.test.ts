import { favoritesApi, clearMockFavorites } from "./favoritesApi";
import { axiosInstance } from "./axiosInstance";
import { Movie } from "../types";

jest.mock("./axiosInstance", () => ({
  axiosInstance: {
    get: jest.fn(),
    post: jest.fn(),
    delete: jest.fn(),
  },
}));

const mockedAxios = axiosInstance as jest.Mocked<typeof axiosInstance>;

const mockMovie: Movie = {
  id: 1,
  title: "Тестовый фильм",
  originalTitle: "Test Movie",
  plot: "Описание",
  posterUrl: "poster.jpg",
  backdropUrl: "backdrop.jpg",
  trailerUrl: "https://youtube.com/watch?v=abc",
  trailerYouTubeId: "abc",
  tmdbRating: 8.5,
  releaseYear: 2020,
  releaseDate: "2020-01-01",
  runtime: 120,
  genres: ["drama"],
  language: "en",
  budget: "1000000",
  revenue: "2000000",
  director: "Режиссёр",
  production: "Студия",
  awardsSummary: "Награды",
  searchL: "test movie",
};

describe("favoritesApi", () => {
  beforeEach(() => {
    localStorage.clear();
    jest.clearAllMocks();
  });

  describe("getFavorites", () => {
    it("возвращает избранные из API при успехе", async () => {
      mockedAxios.get.mockResolvedValue({ data: [mockMovie] });

      const result = await favoritesApi.getFavorites();

      expect(result).toEqual([mockMovie]);
    });

    it("возвращает мок-избранные при 401 (гость)", async () => {
      localStorage.setItem("mockFavorites", JSON.stringify([1]));
      mockedAxios.get.mockRejectedValue({ response: { status: 401 } });

      global.fetch = jest.fn().mockResolvedValue({
        ok: true,
        json: async () => [mockMovie],
      }) as jest.Mock;

      const result = await favoritesApi.getFavorites();

      expect(result).toEqual([mockMovie]);
    });
  });

  describe("addFavorite", () => {
    it("вызывает API добавления при успехе", async () => {
      mockedAxios.post.mockResolvedValue({ data: { result: true } });

      await favoritesApi.addFavorite(1);

      expect(mockedAxios.post).toHaveBeenCalled();
    });

    it("сохраняет в localStorage при 401", async () => {
      mockedAxios.post.mockRejectedValue({ response: { status: 401 } });

      await favoritesApi.addFavorite(1);

      const stored = JSON.parse(localStorage.getItem("mockFavorites") || "[]");
      expect(stored).toContain(1);
    });
  });

  describe("removeFavorite", () => {
    it("удаляет из localStorage при 401", async () => {
      localStorage.setItem("mockFavorites", JSON.stringify([1, 2]));
      mockedAxios.delete.mockRejectedValue({ response: { status: 401 } });

      await favoritesApi.removeFavorite(1);

      const stored = JSON.parse(localStorage.getItem("mockFavorites") || "[]");
      expect(stored).toEqual([2]);
    });
  });

  describe("clearMockFavorites", () => {
    it("очищает mockFavorites в localStorage", () => {
      localStorage.setItem("mockFavorites", JSON.stringify([1, 2, 3]));

      clearMockFavorites();

      expect(localStorage.getItem("mockFavorites")).toBeNull();
    });
  });
});
