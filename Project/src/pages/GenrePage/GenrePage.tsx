import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { moviesApi } from "../../api/moviesApi";
import { Movie } from "../../types";
import { getGenreNameBySlug } from "../../utils/genresData";
import { MovieCard } from "../../components/MovieCard/MovieCard";
import { Loader } from "../../components/ui/Loader/Loader";
import { Button } from "../../components/ui/Button/Button";
import { Skeleton } from "../../components/ui/Skeleton/Skeleton";
import { delay } from "../../utils/delay";
import styles from "./GenrePage.module.scss";

const PAGE_SIZE = 10;
const LOADING_DELAY_MS = 600;

export const GenrePage: React.FC = () => {
  const { genre: slug } = useParams<{ genre: string }>();
  const genreName = slug ? getGenreNameBySlug(slug) : null;

  const [movies, setMovies] = useState<Movie[]>([]);
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [error, setError] = useState(false);

  const isFirstLoad = movies.length === 0 && isLoading;

  useEffect(() => {
    setMovies([]);
    setPage(1);
    setHasMore(true);
    setError(false);
  }, [slug]);

  useEffect(() => {
    if (!slug || !hasMore) return;

    let cancelled = false;
    setIsLoading(true);
    const startedAt = Date.now();

    moviesApi
      .getMovies({ genre: slug, count: PAGE_SIZE, page })
      .then(async (data) => {
        const elapsed = Date.now() - startedAt;
        if (elapsed < LOADING_DELAY_MS) {
          await delay(LOADING_DELAY_MS - elapsed);
        }
        if (cancelled) return;

        setMovies((prev) => {
          const combined = [...prev, ...data];
          return combined.sort((a, b) => b.tmdbRating - a.tmdbRating);
        });

        setHasMore(data.length === PAGE_SIZE);
      })
      .catch(() => {
        if (!cancelled) setError(true);
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [slug, page, hasMore]);

  const handleLoadMore = () => {
    if (!isLoading && hasMore) {
      setPage((prev) => prev + 1);
    }
  };

  if (!slug || !genreName) {
    return (
      <div className={styles.page}>
        <p className={styles.empty}>Жанр не найден</p>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <Link to="/genres" className={styles.backLink} aria-label="Все жанры">
          <img src="/img/icons/arrow.svg" alt="" className={styles.backIcon} />
        </Link>
        <h1 className={styles.title}>{genreName}</h1>
      </div>

      {error && <p className={styles.error}>Не удалось загрузить фильмы</p>}

      {!error && isFirstLoad && (
        <div className={styles.grid}>
          {Array.from({ length: PAGE_SIZE }).map((_, i) => (
            <Skeleton key={i} height="336px" />
          ))}
        </div>
      )}

      {!error && movies.length === 0 && !isLoading && (
        <p className={styles.empty}>В этом жанре пока нет фильмов</p>
      )}

      {movies.length > 0 && (
        <div className={styles.grid}>
          {movies.map((movie) => (
            <MovieCard key={movie.id} movie={movie} variant="genre" />
          ))}
        </div>
      )}

      {isLoading && movies.length > 0 && <Loader />}

      {hasMore && movies.length > 0 && !isLoading && (
        <div className={styles.loadMoreWrapper}>
          <Button onClick={handleLoadMore}>Показать ещё</Button>
        </div>
      )}
    </div>
  );
};
