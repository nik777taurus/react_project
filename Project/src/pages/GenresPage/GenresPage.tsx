import React, { useEffect, useState } from "react";
import { moviesApi } from "../../api/moviesApi";
import { Genre } from "../../types";
import { getGenreBySlug } from "../../utils/genresData";
import { GenreCard } from "../../components/GenreCard/GenreCard";
import { Skeleton } from "../../components/ui/Skeleton/Skeleton";
import styles from "./GenresPage.module.scss";

const LOADING_DELAY_MS = 600;

export const GenresPage: React.FC = () => {
  const [genres, setGenres] = useState<Genre[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const load = async () => {
      const startedAt = Date.now();
      try {
        const slugs = await moviesApi.getGenres();
        const elapsed = Date.now() - startedAt;
        if (elapsed < LOADING_DELAY_MS) {
          await new Promise((resolve) =>
            setTimeout(resolve, LOADING_DELAY_MS - elapsed),
          );
        }

        const mapped: Genre[] = slugs
          .map((slug) => getGenreBySlug(slug))
          .filter((genre): genre is Genre => genre !== null);

        setGenres(mapped);
      } catch {
        setError(true);
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, []);

  if (isLoading) {
    return (
      <div className={styles.page}>
        <h1 className={styles.title}>Жанры фильмов</h1>
        <div className={styles.grid}>
          {Array.from({ length: 20 }).map((_, i) => (
            <Skeleton key={i} height="304px" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.page}>
        <h1 className={styles.title}>Жанры фильмов</h1>
        <p className={styles.error}>Не удалось загрузить жанры</p>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Жанры фильмов</h1>
      {genres.length === 0 ? (
        <p className={styles.empty}>Жанры не найдены</p>
      ) : (
        <div className={styles.grid}>
          {genres.map((genre) => (
            <GenreCard key={genre.slug} genre={genre} />
          ))}
        </div>
      )}
    </div>
  );
};
