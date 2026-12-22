import { Genre } from "../types";

interface GenreMeta {
  slug: string;
  name: string;
  image: string;
}

const GENRES_META: GenreMeta[] = [
  { slug: "history", name: "История", image: "/img/genres/history.jpg" },
  { slug: "horror", name: "Ужасы", image: "/img/genres/horror.jpg" },
  { slug: "scifi", name: "Фантастика", image: "/img/genres/scifi.jpg" },
  { slug: "stand-up", name: "Стендап", image: "/img/genres/stand-up.jpg" },
  { slug: "fantasy", name: "Фэнтези", image: "/img/genres/fantasy.jpg" },
  { slug: "drama", name: "Драма", image: "/img/genres/drama.jpg" },
  { slug: "mystery", name: "Детектив", image: "/img/genres/mystery.jpg" },
  { slug: "family", name: "Семейный", image: "/img/genres/family.jpg" },
  { slug: "comedy", name: "Комедия", image: "/img/genres/comedy.jpg" },
  { slug: "romance", name: "Романтика", image: "/img/genres/romance.jpg" },
  { slug: "music", name: "Мелодрама", image: "/img/genres/music.jpg" },
  { slug: "crime", name: "Криминал", image: "/img/genres/crime.jpg" },
  { slug: "tv-movie", name: "Телефильм", image: "/img/genres/tv-movie.jpg" },
  {
    slug: "documentary",
    name: "Документальный",
    image: "/img/genres/documentary.jpg",
  },
  { slug: "action", name: "Боевик", image: "/img/genres/action.jpg" },
  { slug: "thriller", name: "Триллер", image: "/img/genres/thriller.jpg" },
  { slug: "western", name: "Вестерн", image: "/img/genres/western.jpg" },
  { slug: "animation", name: "Анимация", image: "/img/genres/animation.jpg" },
  { slug: "war", name: "Военный", image: "/img/genres/war.jpg" },
  {
    slug: "adventure",
    name: "Приключения",
    image: "/img/genres/adventure.jpg",
  },
];

export const genresData: Genre[] = GENRES_META.map((meta) => ({
  slug: meta.slug,
  name: meta.name,
  image: meta.image,
}));

export const getGenreSlugByName = (name: string): string | null => {
  const found = GENRES_META.find((meta) => meta.name === name);
  return found ? found.slug : null;
};

export const getGenreNameBySlug = (slug: string): string | null => {
  const found = GENRES_META.find((meta) => meta.slug === slug);
  return found ? found.name : null;
};

export const getGenreBySlug = (slug: string): Genre | null => {
  const found = genresData.find((genre) => genre.slug === slug);
  return found ?? null;
};
