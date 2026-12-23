import { moviesApi } from "./moviesApi";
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

describe("moviesApi", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("getMovies", () => {
    it("возвращает фильмы из API при успехе", async () => {
      mockedAxios.get.mockResolvedValue({ data: [mockMovie] });

      const result = await moviesApi.getMovies({ count: 10, page: 1 });

      expect(result).toEqual([mockMovie]);
    });

    it("возвращает моки при P1001 (падение БД)", async () => {
      mockedAxios.get.mockResolvedValue({
        data: { code: "P1001", name: "PrismaClientKnownRequestError" },
      });

      global.fetch = jest.fn().mockResolvedValue({
        ok: true,
        json: async () => [mockMovie],
      }) as jest.Mock;

      const result = await moviesApi.getMovies({ count: 10 });

      expect(result).toEqual([mockMovie]);
    });

    it("возвращает пустой список при успехе с [] (без fallback)", async () => {
      mockedAxios.get.mockResolvedValue({ data: [] });

      const result = await moviesApi.getMovies({ title: "Spirited Away" });

      expect(result).toEqual([]);
    });
  });

  describe("getTopMovies", () => {
    it("возвращает топ-10 из API при успехе", async () => {
      mockedAxios.get.mockResolvedValue({ data: [mockMovie] });

      const result = await moviesApi.getTopMovies();

      expect(result).toEqual([mockMovie]);
    });

    it("возвращает моки при P1001", async () => {
      mockedAxios.get.mockResolvedValue({
        data: { code: "P1001" },
      });

      global.fetch = jest.fn().mockResolvedValue({
        ok: true,
        json: async () => [mockMovie],
      }) as jest.Mock;

      const result = await moviesApi.getTopMovies();

      expect(result).toEqual([mockMovie]);
    });
  });

  describe("getMovieById", () => {
    it("возвращает фильм из API при успехе", async () => {
      mockedAxios.get.mockResolvedValue({ data: mockMovie });

      const result = await moviesApi.getMovieById(1);

      expect(result).toEqual(mockMovie);
    });

    it("возвращает мок при P1001", async () => {
      mockedAxios.get.mockResolvedValue({
        data: { code: "P1001" },
      });

      global.fetch = jest.fn().mockResolvedValue({
        ok: true,
        json: async () => [mockMovie],
      }) as jest.Mock;

      const result = await moviesApi.getMovieById(1);

      expect(result).toEqual(mockMovie);
    });
  });

  describe("getRandomMovie", () => {
    it("возвращает случайный фильм из API", async () => {
      mockedAxios.get.mockResolvedValue({ data: mockMovie });

      const result = await moviesApi.getRandomMovie();

      expect(result).toEqual(mockMovie);
    });
  });

  describe("getGenres", () => {
    it("возвращает жанры из API при успехе", async () => {
      mockedAxios.get.mockResolvedValue({ data: ["drama", "comedy"] });

      const result = await moviesApi.getGenres();

      expect(result).toEqual(["drama", "comedy"]);
    });

    it("возвращает хардкод жанров при P1001", async () => {
      mockedAxios.get.mockResolvedValue({
        data: { code: "P1001" },
      });

      const result = await moviesApi.getGenres();

      expect(result.length).toBe(20);
      expect(result).toContain("drama");
    });
  });
});
