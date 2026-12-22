import {
  genresData,
  getGenreBySlug,
  getGenreNameBySlug,
  getGenreSlugByName,
} from "./genresData";

describe("genresData", () => {
  it("содержит 20 жанров", () => {
    expect(genresData).toHaveLength(20);
  });

  it("каждый жанр имеет slug, name и image", () => {
    genresData.forEach((genre) => {
      expect(genre.slug).toBeTruthy();
      expect(genre.name).toBeTruthy();
      expect(genre.image).toBeTruthy();
    });
  });
});

describe("getGenreSlugByName", () => {
  it('возвращает slug для "Драма"', () => {
    expect(getGenreSlugByName("Драма")).toBe("drama");
  });

  it("возвращает null для несуществующего жанра", () => {
    expect(getGenreSlugByName("Несуществующий")).toBeNull();
  });
});

describe("getGenreNameBySlug", () => {
  it('возвращает "Драма" для slug "drama"', () => {
    expect(getGenreNameBySlug("drama")).toBe("Драма");
  });

  it("возвращает null для несуществующего slug", () => {
    expect(getGenreNameBySlug("nonexistent")).toBeNull();
  });
});

describe("getGenreBySlug", () => {
  it('возвращает полный объект Genre для "drama"', () => {
    const genre = getGenreBySlug("drama");
    expect(genre).toEqual({
      slug: "drama",
      name: "Драма",
      image: expect.stringContaining("drama"),
    });
  });

  it("возвращает null для несуществующего slug", () => {
    expect(getGenreBySlug("nonexistent")).toBeNull();
  });
});
