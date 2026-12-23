import { configureStore } from "@reduxjs/toolkit";
import authReducer, {
  forceLogout,
  loginUser,
  logoutUser,
  registerUser,
} from "./authSlice";
import favoritesReducer from "../favorites/favoritesSlice";
import modalsReducer from "../modals/modalsSlice";
import toastsReducer from "../toasts/toastsSlice";
import { authApi } from "../../api/authApi";
import { clearMockFavorites, favoritesApi } from "../../api/favoritesApi";
import { User } from "../../types";

jest.mock("../../api/authApi");
jest.mock("../../api/favoritesApi", () => ({
  clearMockFavorites: jest.fn(),
  favoritesApi: {
    getFavorites: jest.fn(),
    addFavorite: jest.fn(),
    removeFavorite: jest.fn(),
  },
}));

const mockedAuthApi = authApi as jest.Mocked<typeof authApi>;
const mockedFavoritesApi = favoritesApi as jest.Mocked<typeof favoritesApi>;
const mockedClearMockFavorites = clearMockFavorites as jest.MockedFunction<
  typeof clearMockFavorites
>;

const createTestStore = () =>
  configureStore({
    reducer: {
      auth: authReducer,
      favorites: favoritesReducer,
      modals: modalsReducer,
      toasts: toastsReducer,
    },
  });

const mockUser: User = {
  id: 1,
  email: "test@test.com",
  name: "Иван",
  surname: "Иванов",
};

describe("authSlice", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("loginUser", () => {
    it("при успешном логине сохраняет user и isInitialized", async () => {
      mockedAuthApi.login.mockResolvedValue({} as User);
      mockedAuthApi.getProfile.mockResolvedValue(mockUser);

      const store = createTestStore();
      await store.dispatch(
        loginUser({ email: "test@test.com", password: "123" }),
      );

      const state = store.getState().auth;
      expect(state.user).toEqual(mockUser);
      expect(state.isInitialized).toBe(true);
      expect(state.status).toBe("succeeded");
    });

    it("при ошибке логина ставит status=failed и error", async () => {
      mockedAuthApi.login.mockRejectedValue(new Error("401"));

      const store = createTestStore();
      await store.dispatch(
        loginUser({ email: "bad@test.com", password: "bad" }),
      );

      const state = store.getState().auth;
      expect(state.user).toBeNull();
      expect(state.status).toBe("failed");
      expect(state.error).toBeTruthy();
    });
  });

  describe("registerUser", () => {
    it("при успешной регистрации НЕ заполняет user (по ТЗ пользователь не авторизован)", async () => {
      mockedAuthApi.register.mockResolvedValue({} as User);

      const store = createTestStore();
      await store.dispatch(
        registerUser({
          email: "test@test.com",
          password: "123",
          name: "Иван",
          surname: "Иванов",
        }),
      );

      const state = store.getState().auth;
      expect(state.user).toBeNull();
      expect(state.status).toBe("succeeded");
      expect(state.isInitialized).toBe(true);
    });

    it("при ошибке регистрации ставит status=failed", async () => {
      mockedAuthApi.register.mockRejectedValue(new Error("400"));

      const store = createTestStore();
      await store.dispatch(
        registerUser({
          email: "bad@test.com",
          password: "123",
          name: "Иван",
          surname: "Иванов",
        }),
      );

      const state = store.getState().auth;
      expect(state.user).toBeNull();
      expect(state.status).toBe("failed");
    });
  });

  describe("logoutUser", () => {
    it("очищает user после выхода", async () => {
      mockedAuthApi.login.mockResolvedValue({} as User);
      mockedAuthApi.getProfile.mockResolvedValue(mockUser);
      mockedAuthApi.logout.mockResolvedValue();

      const store = createTestStore();
      await store.dispatch(
        loginUser({ email: "test@test.com", password: "123" }),
      );
      expect(store.getState().auth.user).toEqual(mockUser);

      await store.dispatch(logoutUser());
      expect(store.getState().auth.user).toBeNull();
      expect(store.getState().auth.status).toBe("idle");
      expect(mockedClearMockFavorites).toHaveBeenCalled();
    });

    it("НЕ очищает user при ошибке logout (503)", async () => {
      mockedAuthApi.login.mockResolvedValue({} as User);
      mockedAuthApi.getProfile.mockResolvedValue(mockUser);
      mockedAuthApi.logout.mockRejectedValue({ response: { status: 503 } });

      const store = createTestStore();
      await store.dispatch(
        loginUser({ email: "test@test.com", password: "123" }),
      );
      expect(store.getState().auth.user).toEqual(mockUser);

      await store.dispatch(logoutUser());
      expect(store.getState().auth.user).toEqual(mockUser);
      expect(mockedClearMockFavorites).not.toHaveBeenCalled();
    });
  });

  describe("forceLogout", () => {
    it("очищает user принудительно", async () => {
      mockedAuthApi.login.mockResolvedValue({} as User);
      mockedAuthApi.getProfile.mockResolvedValue(mockUser);

      const store = createTestStore();
      await store.dispatch(
        loginUser({ email: "test@test.com", password: "123" }),
      );
      expect(store.getState().auth.user).toEqual(mockUser);

      store.dispatch(forceLogout());
      expect(store.getState().auth.user).toBeNull();
      expect(store.getState().auth.status).toBe("idle");
    });
  });
});
