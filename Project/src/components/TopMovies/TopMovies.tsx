import React, { useState, useEffect } from "react";
import { moviesApi } from "../../api/moviesApi";
import { Movie } from "../../types";
import { MovieCard } from "../MovieCard/MovieCard";
import { delay } from "../../utils/delay";
import styles from "./TopMovies.module.scss";

const LOADING_DELAY_MS = 600;
const TOP_COUNT = 10;

export const TopMovies: React.FC = () => {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      const startedAt = Date.now();
      try {
        const data = await moviesApi.getTopMovies();
        const elapsed = Date.now() - startedAt;
        if (elapsed < LOADING_DELAY_MS) {
          await delay(LOADING_DELAY_MS - elapsed);
        }
        setMovies(data);
      } catch {
        setMovies([]);
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, []);

  if (isLoading) {
    return (
      <section className={styles.section}>
        <h2 className={styles.title}>Топ 10 фильмов</h2>
        <div className={styles.gridWrapper}>
          <div className={styles.grid}>
            {Array.from({ length: TOP_COUNT }).map((_, i) => (
              <div key={i} className={styles.skeletonCard}>
                <div className={styles.skeletonPoster} />
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (movies.length === 0) return null;

  return (
    <section className={styles.section}>
      <h2 className={styles.title}>Топ 10 фильмов</h2>
      <div className={styles.gridWrapper}>
        <div className={styles.grid}>
          {movies.map((movie, index) => (
            <div key={movie.id} className={styles.cardWrapper}>
              <span className={styles.rank}>{index + 1}</span>
              <MovieCard movie={movie} variant="top" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
