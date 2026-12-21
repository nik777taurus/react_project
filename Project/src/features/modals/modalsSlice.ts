import { createSlice, PayloadAction } from "@reduxjs/toolkit";

type ModalType = "auth" | "search" | "trailer" | null;

interface ModalsState {
  activeModal: ModalType;
  trailerUrl: string | null;
  trailerTitle: string | null;
  searchQuery: string;
}

const initialState: ModalsState = {
  activeModal: null,
  trailerUrl: null,
  trailerTitle: null,
  searchQuery: "",
};

const modalsSlice = createSlice({
  name: "modals",
  initialState,
  reducers: {
    openAuthModal: (state) => {
      state.activeModal = "auth";
    },
    openSearchModal: (state) => {
      state.activeModal = "search";
    },
    openTrailerModal: (
      state,
      action: PayloadAction<{ url: string; title: string }>,
    ) => {
      state.activeModal = "trailer";
      state.trailerUrl = action.payload.url;
      state.trailerTitle = action.payload.title;
    },
    closeModal: (state) => {
      state.activeModal = null;
      state.trailerUrl = null;
      state.trailerTitle = null;
      state.searchQuery = "";
    },
    setSearchQuery: (state, action: PayloadAction<string>) => {
      state.searchQuery = action.payload;
    },
  },
});

export const {
  openAuthModal,
  openSearchModal,
  openTrailerModal,
  closeModal,
  setSearchQuery,
} = modalsSlice.actions;

export default modalsSlice.reducer;
