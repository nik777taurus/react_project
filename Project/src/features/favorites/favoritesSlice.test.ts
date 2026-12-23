import { configureStore } from "@reduxjs/toolkit";
import favoritesReducer, {
  addFavorite,
  clearFavorites,
  fetchFavorites,
  removeFavorite,
} from "./favoritesSlice";
import authReducer from "../auth/authSlice";
import modalsReducer from "../modals/modalsSlice";
import toastsReducer from "../toasts/toastsSlice";
import { favoritesApi } from "../../api/favoritesApi";
import { Movie } from "../../types";

jest.mock("../../api/favoritesApi");

const mockedFavoritesApi = favoritesApi as jest.Mocked<typeof favoritesApi>;

const createTestStore = () =>
  configureStore({
    reducer: {
      auth: authReducer,
      favorites: favoritesReducer,
      modals: modalsReducer,
      toasts: toastsReducer,
    },
  });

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

describe("favoritesSlice", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("fetchFavorites", () => {
    it("загружает список избранных", async () => {
      mockedFavoritesApi.getFavorites.mockResolvedValue([mockMovie]);

      const store = createTestStore();
      await store.dispatch(fetchFavorites());

      const state = store.getState().favorites;
      expect(state.movies).toEqual([mockMovie]);
      expect(state.status).toBe("succeeded");
    });

    it("при ошибке ставит status=failed и показывает тост", async () => {
      mockedFavoritesApi.getFavorites.mockRejectedValue(new Error("500"));

      const store = createTestStore();
      await store.dispatch(fetchFavorites());

      const state = store.getState().favorites;
      expect(state.status).toBe("failed");

      const toasts = store.getState().toasts.items;
      expect(toasts.some((t) => t.type === "error")).toBe(true);
    });
  });

  describe("addFavorite", () => {
    it("вызывает API добавления и показывает success-тост", async () => {
      mockedFavoritesApi.addFavorite.mockResolvedValue();

      const store = createTestStore();
      await store.dispatch(addFavorite(1));

      expect(mockedFavoritesApi.addFavorite).toHaveBeenCalledWith(1);

      const toasts = store.getState().toasts.items;
      expect(toasts.some((t) => t.message.includes("Добавлено"))).toBe(true);
    });
  });

  describe("removeFavorite", () => {
    it("удаляет фильм из списка и показывает success-тост", async () => {
      mockedFavoritesApi.getFavorites.mockResolvedValue([mockMovie]);
      mockedFavoritesApi.removeFavorite.mockResolvedValue();

      const store = createTestStore();
      await store.dispatch(fetchFavorites());
      expect(store.getState().favorites.movies).toHaveLength(1);

      await store.dispatch(removeFavorite(1));
      expect(store.getState().favorites.movies).toHaveLength(0);

      const toasts = store.getState().toasts.items;
      expect(toasts.some((t) => t.message.includes("Удалено"))).toBe(true);
    });
  });

  describe("clearFavorites", () => {
    it("очищает список", async () => {
      mockedFavoritesApi.getFavorites.mockResolvedValue([mockMovie]);

      const store = createTestStore();
      await store.dispatch(fetchFavorites());
      expect(store.getState().favorites.movies).toHaveLength(1);

      store.dispatch(clearFavorites());
      expect(store.getState().favorites.movies).toHaveLength(0);
    });
  });
});
