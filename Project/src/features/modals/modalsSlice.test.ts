import modalsReducer, {
  closeModal,
  openAuthModal,
  openSearchModal,
  openTrailerModal,
  setSearchQuery,
} from "./modalsSlice";

describe("modalsSlice", () => {
  it("openAuthModal устанавливает activeModal = auth", () => {
    const state = modalsReducer(undefined, openAuthModal());
    expect(state.activeModal).toBe("auth");
  });

  it("openSearchModal устанавливает activeModal = search", () => {
    const state = modalsReducer(undefined, openSearchModal());
    expect(state.activeModal).toBe("search");
  });

  it("openTrailerModal устанавливает url и title", () => {
    const state = modalsReducer(
      undefined,
      openTrailerModal({
        url: "https://youtube.com/watch?v=abc",
        title: "Test",
      }),
    );
    expect(state.activeModal).toBe("trailer");
    expect(state.trailerUrl).toBe("https://youtube.com/watch?v=abc");
    expect(state.trailerTitle).toBe("Test");
  });

  it("closeModal сбрасывает все поля", () => {
    const initialState = modalsReducer(
      undefined,
      openTrailerModal({
        url: "https://youtube.com/watch?v=abc",
        title: "Test",
      }),
    );
    const state = modalsReducer(initialState, closeModal());
    expect(state.activeModal).toBeNull();
    expect(state.trailerUrl).toBeNull();
    expect(state.trailerTitle).toBeNull();
    expect(state.searchQuery).toBe("");
  });

  it("setSearchQuery устанавливает searchQuery", () => {
    const state = modalsReducer(undefined, setSearchQuery("Sherlock"));
    expect(state.searchQuery).toBe("Sherlock");
  });
});
