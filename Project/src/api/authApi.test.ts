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

    it("возвращает мок-пользователя при 400 (ALLOW_MOCK_AUTH=true)", async () => {
      mockedAxios.post.mockRejectedValue({
        response: { status: 400, data: { error: "Invalid" } },
      });

      const result = await authApi.login({
        email: "bad@test.com",
        password: "bad",
      });

      expect(result).toEqual({
        id: 1,
        email: "bad@test.com",
        name: "Иван",
        surname: "Иванов",
      });
      expect(localStorage.getItem("mockUser")).toBeTruthy();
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
});
