import { getEmbedUrl, getYouTubeId, getYouTubeThumbnail } from "./youtube";

describe("getEmbedUrl", () => {
  it("возвращает embed-URL для стандартной ссылки youtube.com/watch", () => {
    const result = getEmbedUrl("https://www.youtube.com/watch?v=dQw4w9WgXcQ");
    expect(result).toBe("https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=1");
  });

  it("возвращает embed-URL для короткой ссылки youtu.be", () => {
    const result = getEmbedUrl("https://youtu.be/dQw4w9WgXcQ");
    expect(result).toBe("https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=1");
  });

  it("возвращает embed-URL для уже embed-ссылки", () => {
    const result = getEmbedUrl("https://www.youtube.com/embed/dQw4w9WgXcQ");
    expect(result).toBe("https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=1");
  });

  it("возвращает embed-URL для ссылки shorts", () => {
    const result = getEmbedUrl("https://www.youtube.com/shorts/dQw4w9WgXcQ");
    expect(result).toBe("https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=1");
  });

  it("возвращает null для пустой строки", () => {
    expect(getEmbedUrl("")).toBeNull();
  });

  it("возвращает null для мусорной строки", () => {
    expect(getEmbedUrl("not a youtube url")).toBeNull();
  });

  it("возвращает null для ссылки без видео-ID", () => {
    expect(getEmbedUrl("https://www.youtube.com/watch")).toBeNull();
  });
});

describe("getYouTubeThumbnail", () => {
  it("возвращает URL превью для валидной ссылки", () => {
    const result = getYouTubeThumbnail(
      "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    );
    expect(result).toBe(
      "https://img.youtube.com/vi/dQw4w9WgXcQ/maxresdefault.jpg",
    );
  });

  it("возвращает null для пустой строки", () => {
    expect(getYouTubeThumbnail("")).toBeNull();
  });

  it("возвращает null для мусора", () => {
    expect(getYouTubeThumbnail("not a url")).toBeNull();
  });
});

describe("getYouTubeId", () => {
  it("извлекает ID из стандартной ссылки", () => {
    expect(getYouTubeId("https://www.youtube.com/watch?v=dQw4w9WgXcQ")).toBe(
      "dQw4w9WgXcQ",
    );
  });

  it("извлекает ID из короткой ссылки", () => {
    expect(getYouTubeId("https://youtu.be/dQw4w9WgXcQ")).toBe("dQw4w9WgXcQ");
  });

  it("извлекает ID из embed-ссылки", () => {
    expect(getYouTubeId("https://www.youtube.com/embed/dQw4w9WgXcQ")).toBe(
      "dQw4w9WgXcQ",
    );
  });

  it("извлекает ID из shorts", () => {
    expect(getYouTubeId("https://www.youtube.com/shorts/dQw4w9WgXcQ")).toBe(
      "dQw4w9WgXcQ",
    );
  });

  it("возвращает null для пустой строки", () => {
    expect(getYouTubeId("")).toBeNull();
  });

  it("возвращает null для мусора", () => {
    expect(getYouTubeId("not a url")).toBeNull();
  });
});
