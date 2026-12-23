import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { authApi } from "../../api/authApi";
import { AuthCredentials, RegisterData, User } from "../../types";
import { addToast } from "../toasts/toastsSlice";
import type { AppDispatch, RootState } from "../../app/store";
import { clearMockFavorites } from "../../api/favoritesApi";

interface AuthState {
  user: User | null;
  status: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
  isInitialized: boolean;
}

const initialState: AuthState = {
  user: null,
  status: "idle",
  error: null,
  isInitialized: false,
};

export const loginUser = createAsyncThunk<
  User,
  AuthCredentials,
  { rejectValue: string; dispatch: AppDispatch }
>("auth/login", async (credentials, { rejectWithValue, dispatch }) => {
  try {
    await authApi.login(credentials);
    const user = await authApi.getProfile();
    dispatch(
      addToast({ type: "success", message: "Пользователь авторизован" }),
    );
    return user;
  } catch {
    dispatch(addToast({ type: "error", message: "Неверный email или пароль" }));
    return rejectWithValue("Неверный email или пароль");
  }
});

export const registerUser = createAsyncThunk<
  User,
  RegisterData,
  { rejectValue: string; dispatch: AppDispatch }
>("auth/register", async (data, { rejectWithValue, dispatch }) => {
  try {
    const user = await authApi.register(data);
    dispatch(
      addToast({ type: "success", message: "Пользователь зарегистрирован" }),
    );
    return user;
  } catch {
    dispatch(
      addToast({ type: "error", message: "Не удалось зарегистрироваться" }),
    );
    return rejectWithValue("Не удалось зарегистрироваться");
  }
});

export const logoutUser = createAsyncThunk<
  void,
  void,
  { rejectValue: string; dispatch: AppDispatch }
>("auth/logout", async (_, { rejectWithValue, dispatch }) => {
  try {
    await authApi.logout();
    clearMockFavorites();
  } catch {
    dispatch(
      addToast({
        type: "error",
        message: "Не удалось выйти из аккаунта. Попробуйте ещё раз",
      }),
    );
    return rejectWithValue("Не удалось выйти из аккаунта");
  }
});

export const fetchProfile = createAsyncThunk<
  User,
  void,
  { rejectValue: string; state: RootState; dispatch: AppDispatch }
>("auth/fetchProfile", async (_, { rejectWithValue, dispatch }) => {
  try {
    return await authApi.getProfile();
  } catch (error: any) {
    const status = error?.response?.status;
    if (status === 401) return rejectWithValue("unauthorized");
    dispatch(
      addToast({ type: "error", message: "Не удалось проверить сессию" }),
    );
    return rejectWithValue("error");
  }
});

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    forceLogout: (state) => {
      state.user = null;
      state.status = "idle";
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUser.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.user = action.payload;
        state.isInitialized = true;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload || "Ошибка авторизации";
      })
      .addCase(registerUser.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state) => {
        state.status = "succeeded";
        state.isInitialized = true;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload || "Ошибка регистрации";
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null;
        state.status = "idle";
        state.error = null;
      })
      .addCase(fetchProfile.fulfilled, (state, action) => {
        state.user = action.payload;
        state.isInitialized = true;
      })
      .addCase(fetchProfile.rejected, (state) => {
        state.isInitialized = true;
      });
  },
});

export const { forceLogout } = authSlice.actions;
export default authSlice.reducer;
