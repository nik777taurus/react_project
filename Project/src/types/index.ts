export interface Movie {
  id: number;
  title: string;
  originalTitle: string;
  plot: string;
  posterUrl: string;
  backdropUrl: string;
  trailerUrl: string;
  trailerYouTubeId: string;
  tmdbRating: number;
  releaseYear: number;
  releaseDate: string;
  runtime: number;
  genres?: string[];
  language: string;
  budget: string | null;
  revenue: string | null;
  director: string;
  production: string | null;
  awardsSummary: string | null;
  searchL: string;
}

export interface User {
  id: number;
  email: string;
  name: string;
  surname: string;
}

export interface Genre {
  slug: string;
  name: string;
  image: string;
}

export interface AuthCredentials {
  email: string;
  password: string;
}

export interface RegisterData extends AuthCredentials {
  name: string;
  surname: string;
}
