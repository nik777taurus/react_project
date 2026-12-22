import { authApi } from "./authApi";
import { axiosInstance } from "./axiosInstance";

jest.mock("./axiosInstance", () => ({
  axiosInstance: {
    post: jest.fn(),
    get: jest.fn(),
  },
}));

const mockedAxios = axiosInstance as jest.Mocked<typeof axiosInstance>;

describe("authApi", () => {
  beforeEach(() => {
    localStorage.clear();
    jest.clearAllMocks();
    jest.spyOn(console, "warn").mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe("login", () => {
    it("возвращает реального пользователя при успехе", async () => {
      const realUser = {
        id: 42,
        email: "real@test.com",
        name: "Реал",
        surname: "Юзер",
      };
      mockedAxios.post.mockResolvedValue({ data: realUser });

      const result = await authApi.login({
        email: "real@test.com",
        password: "123",
      });

      expect(result).toEqual(realUser);
      expect(localStorage.getItem("mockUser")).toBeNull();
    });

    it("возвращает мок-пользователя при ERR_NETWORK", async () => {
      mockedAxios.post.mockRejectedValue({ code: "ERR_NETWORK" });

      const result = await authApi.login({
        email: "test@test.com",
        password: "123",
      });

      expect(result).toEqual({
        id: 1,
        email: "test@test.com",
        name: "Иван",
        surname: "Иванов",
      });
      expect(localStorage.getItem("mockUser")).toBeTruthy();
    });

    it("пробрасывает 400 (неверные данные) — без fallback", async () => {
      mockedAxios.post.mockRejectedValue({
        response: { status: 400, data: { error: "Invalid" } },
      });

      await expect(
        authApi.login({ email: "bad@test.com", password: "bad" }),
      ).rejects.toBeTruthy();
      expect(localStorage.getItem("mockUser")).toBeNull();
    });
  });

  describe("register", () => {
    it("возвращает мок-пользователя при ERR_NETWORK", async () => {
      mockedAxios.post.mockRejectedValue({ code: "ERR_NETWORK" });

      const result = await authApi.register({
        email: "new@test.com",
        password: "123",
        name: "Пётр",
        surname: "Петров",
      });

      expect(result).toEqual({
        id: 1,
        email: "new@test.com",
        name: "Пётр",
        surname: "Петров",
      });
    });

    it("возвращает реального пользователя при успехе", async () => {
      const realUser = {
        id: 7,
        email: "new@test.com",
        name: "Пётр",
        surname: "Петров",
      };
      mockedAxios.post.mockResolvedValue({ data: realUser });

      const result = await authApi.register({
        email: "new@test.com",
        password: "123",
        name: "Пётр",
        surname: "Петров",
      });

      expect(result).toEqual(realUser);
      expect(localStorage.getItem("mockUser")).toBeNull();
    });

    it("пробрасывает 400 при регистрации — без fallback", async () => {
      mockedAxios.post.mockRejectedValue({
        response: { status: 400, data: { error: "Email already exists" } },
      });

      await expect(
        authApi.register({
          email: "exists@test.com",
          password: "123",
          name: "Иван",
          surname: "Иванов",
        }),
      ).rejects.toBeTruthy();
      expect(localStorage.getItem("mockUser")).toBeNull();
    });
  });

  describe("getProfile", () => {
    it("возвращает мок-пользователя при 401 и наличии в localStorage", async () => {
      const mockUser = {
        id: 1,
        email: "test@test.com",
        name: "Иван",
        surname: "Иванов",
      };
      localStorage.setItem("mockUser", JSON.stringify(mockUser));
      mockedAxios.get.mockRejectedValue({ response: { status: 401 } });

      const result = await authApi.getProfile();

      expect(result).toEqual(mockUser);
    });

    it("пробрасывает 401 если мок-пользователя нет", async () => {
      mockedAxios.get.mockRejectedValue({ response: { status: 401 } });

      await expect(authApi.getProfile()).rejects.toBeTruthy();
    });
  });

  describe("logout", () => {
    it("вызывает API и очищает mockUser при успехе", async () => {
      localStorage.setItem("mockUser", JSON.stringify({ id: 1 }));
      mockedAxios.get.mockResolvedValue({ data: { result: true } });

      await authApi.logout();

      expect(mockedAxios.get).toHaveBeenCalledWith("/auth/logout");
      expect(localStorage.getItem("mockUser")).toBeNull();
    });

    it("пробрасывает 503 — без очистки mockUser", async () => {
      localStorage.setItem("mockUser", JSON.stringify({ id: 1 }));
      mockedAxios.get.mockRejectedValue({ response: { status: 503 } });

      await expect(authApi.logout()).rejects.toBeTruthy();
      expect(localStorage.getItem("mockUser")).not.toBeNull();
    });
  });
});
