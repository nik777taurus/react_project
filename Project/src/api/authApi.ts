import { axiosInstance } from "./axiosInstance";
import { AuthCredentials, RegisterData, User } from "../types";

const MOCK_USER_KEY = "mockUser";
const ALLOW_MOCK_AUTH = process.env.REACT_APP_ALLOW_MOCK_AUTH === "true";

const isPrismaErrorInResponse = (data: unknown): boolean => {
  if (!data || typeof data !== "object" || Array.isArray(data)) return false;
  const obj = data as Record<string, unknown>;
  return obj.code === "P1001" || obj.name === "PrismaClientKnownRequestError";
};

const shouldFallback = (error: unknown, allow400 = false): boolean => {
  if (!error || typeof error !== "object") return false;
  const err = error as {
    response?: { status?: number; data?: unknown };
    code?: string;
  };
  if (err.code === "ERR_NETWORK") return true;
  if (err.response && isPrismaErrorInResponse(err.response.data)) return true;
  if (err.response?.status && err.response.status >= 500) return true;
  if (allow400 && err.response?.status === 400) return true;
  return false;
};

const getMockUser = (): User | null => {
  try {
    const raw = localStorage.getItem(MOCK_USER_KEY);
    return raw ? (JSON.parse(raw) as User) : null;
  } catch {
    return null;
  }
};

const saveMockUser = (user: User) => {
  localStorage.setItem(MOCK_USER_KEY, JSON.stringify(user));
};

const clearMockUser = () => {
  localStorage.removeItem(MOCK_USER_KEY);
};

export const authApi = {
  async login(credentials: AuthCredentials): Promise<User> {
    try {
      const { data } = await axiosInstance.post<User>(
        "/auth/login",
        credentials,
      );

      if (isPrismaErrorInResponse(data)) {
        throw new Error("Prisma error in response");
      }

      clearMockUser();
      return data;
    } catch (error) {
      if (!shouldFallback(error, ALLOW_MOCK_AUTH)) {
        throw error;
      }
      console.warn("[authApi.login] ... Используем мок-пользователя.", error);
      const mockUser: User = {
        id: 1,
        email: credentials.email,
        name: "Иван",
        surname: "Иванов",
      };
      saveMockUser(mockUser);
      return mockUser;
    }
  },

  async register(registerData: RegisterData): Promise<User> {
    try {
      const { data } = await axiosInstance.post<User>("/user", registerData);

      if (isPrismaErrorInResponse(data)) {
        throw new Error("Prisma error in response");
      }

      clearMockUser();
      return data;
    } catch (error) {
      if (!shouldFallback(error, ALLOW_MOCK_AUTH)) {
        throw error;
      }
      console.warn(
        "[authApi.register] ... Используем мок-пользователя.",
        error,
      );
      const mockUser: User = {
        id: 1,
        email: registerData.email,
        name: registerData.name,
        surname: registerData.surname,
      };
      saveMockUser(mockUser);
      return mockUser;
    }
  },

  async getProfile(): Promise<User> {
    try {
      const { data } = await axiosInstance.get<User>("/profile");

      if (isPrismaErrorInResponse(data)) {
        throw new Error("Prisma error in response");
      }

      clearMockUser();
      return data;
    } catch (error) {
      const err = error as { response?: { status?: number } };
      if (err.response?.status === 401) {
        const mockUser = getMockUser();
        if (mockUser) return mockUser;
        throw error;
      }
      if (!shouldFallback(error)) {
        throw error;
      }
      const mockUser = getMockUser();
      if (mockUser) {
        console.warn(
          "[authApi.getProfile] БД API недоступна. Возвращаем мок-пользователя.",
          error,
        );
        return mockUser;
      }
      throw error;
    }
  },

  async logout(): Promise<void> {
    try {
      await axiosInstance.get("/auth/logout");
    } catch (error) {
      if (!shouldFallback(error)) {
        clearMockUser();
        throw error;
      }
      console.warn(
        "[authApi.logout] БД API недоступна. Очищаем мок-пользователя.",
        error,
      );
    } finally {
      clearMockUser();
    }
  },
};
