import {
  genresData,
  getGenreSlugByName,
  getGenreNameBySlug,
} from "./genresData";

describe("genresData", () => {
  it("содержит 20 жанров", () => {
    expect(genresData).toHaveLength(20);
  });

  it("каждый жанр имеет name и image", () => {
    genresData.forEach((genre) => {
      expect(genre.name).toBeTruthy();
      expect(genre.image).toBeTruthy();
    });
  });
});

describe("getGenreSlugByName", () => {
  it('возвращает slug для "Драма"', () => {
    expect(getGenreSlugByName("Драма")).toBe("drama");
  });

  it('возвращает slug для "Комедия"', () => {
    expect(getGenreSlugByName("Комедия")).toBe("comedy");
  });

  it('возвращает slug для "Фантастика" (с пробелом)', () => {
    expect(getGenreSlugByName("Фантастика")).toBe("scifi");
  });

  it("возвращает null для несуществующего жанра", () => {
    expect(getGenreSlugByName("Несуществующий")).toBeNull();
  });

  it("возвращает null для пустой строки", () => {
    expect(getGenreSlugByName("")).toBeNull();
  });
});

describe("getGenreNameBySlug", () => {
  it('возвращает "Драма" для slug "drama"', () => {
    expect(getGenreNameBySlug("drama")).toBe("Драма");
  });

  it('возвращает "Фантастика" для slug "scifi"', () => {
    expect(getGenreNameBySlug("scifi")).toBe("Фантастика");
  });

  it("возвращает null для несуществующего slug", () => {
    expect(getGenreNameBySlug("nonexistent")).toBeNull();
  });

  it("возвращает null для пустой строки", () => {
    expect(getGenreNameBySlug("")).toBeNull();
  });
});
