import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { favoritesApi } from "../../api/favoritesApi";
import { Movie } from "../../types";
import { addToast } from "../toasts/toastsSlice";
import type { AppDispatch } from "../../app/store";

interface FavoritesState {
  movies: Movie[];
  status: "idle" | "loading" | "succeeded" | "failed";
}

const initialState: FavoritesState = {
  movies: [],
  status: "idle",
};

export const fetchFavorites = createAsyncThunk<
  Movie[],
  void,
  { dispatch: AppDispatch }
>("favorites/fetch", async (_, { dispatch }) => {
  try {
    return await favoritesApi.getFavorites();
  } catch (error) {
    dispatch(
      addToast({ type: "error", message: "Не удалось загрузить избранное" }),
    );
    throw error;
  }
});

export const addFavorite = createAsyncThunk<
  number,
  number,
  { dispatch: AppDispatch }
>("favorites/add", async (movieId, { dispatch }) => {
  try {
    await favoritesApi.addFavorite(movieId);
    dispatch(addToast({ type: "success", message: "Добавлено в избранное" }));
    return movieId;
  } catch (error) {
    dispatch(
      addToast({ type: "error", message: "Не удалось добавить в избранное" }),
    );
    throw error;
  }
});

export const removeFavorite = createAsyncThunk<
  number,
  number,
  { dispatch: AppDispatch }
>("favorites/remove", async (movieId, { dispatch }) => {
  try {
    await favoritesApi.removeFavorite(movieId);
    dispatch(addToast({ type: "success", message: "Удалено из избранного" }));
    return movieId;
  } catch (error) {
    dispatch(
      addToast({ type: "error", message: "Не удалось удалить из избранного" }),
    );
    throw error;
  }
});

const favoritesSlice = createSlice({
  name: "favorites",
  initialState,
  reducers: {
    clearFavorites: (state) => {
      state.movies = [];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchFavorites.pending, (state) => {
        state.status = "loading";
      })
      .addCase(fetchFavorites.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.movies = action.payload;
      })
      .addCase(fetchFavorites.rejected, (state) => {
        state.status = "failed";
      })
      .addCase(removeFavorite.fulfilled, (state, action) => {
        state.movies = state.movies.filter((m) => m.id !== action.payload);
      });
  },
});

export const { clearFavorites } = favoritesSlice.actions;
export default favoritesSlice.reducer;
