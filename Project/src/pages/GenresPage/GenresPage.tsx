import React, { useEffect, useState } from "react";
import { genresData } from "../../utils/genresData";
import { GenreCard } from "../../components/GenreCard/GenreCard";
import styles from "./GenresPage.module.scss";

const LOADING_DELAY_MS = 500;

export const GenresPage: React.FC = () => {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), LOADING_DELAY_MS);
    return () => clearTimeout(timer);
  }, []);

  if (isLoading) {
    return (
      <div className={styles.page}>
        <h1 className={styles.title}>Жанры фильмов</h1>
        <div className={styles.grid}>
          {genresData.map((genre) => (
            <div key={genre.name} className={styles.skeletonCard} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Жанры фильмов</h1>
      <div className={styles.grid}>
        {genresData.map((genre) => (
          <GenreCard key={genre.name} genre={genre} />
        ))}
      </div>
    </div>
  );
};
