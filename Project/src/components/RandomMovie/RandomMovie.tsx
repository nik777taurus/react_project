import React, { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { moviesApi } from "../../api/moviesApi";
import { Movie } from "../../types";
import {
  addFavorite,
  fetchFavorites,
  removeFavorite,
} from "../../features/favorites/favoritesSlice";
import {
  openAuthModal,
  openTrailerModal,
} from "../../features/modals/modalsSlice";
import { Rating } from "../ui/Rating/Rating";
import { Button } from "../ui/Button/Button";
import { Skeleton } from "../ui/Skeleton/Skeleton";
import { delay } from "../../utils/delay";
import styles from "./RandomMovie.module.scss";

const LOADING_DELAY_MS = 700;

export const RandomMovie: React.FC = () => {
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const favorites = useAppSelector((state) => state.favorites.movies);

  const [movie, setMovie] = useState<Movie | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const loadRandomMovie = useCallback(async () => {
    setIsLoading(true);
    const startedAt = Date.now();
    try {
      const data = await moviesApi.getRandomMovie();
      const elapsed = Date.now() - startedAt;
      if (elapsed < LOADING_DELAY_MS) {
        await delay(LOADING_DELAY_MS - elapsed);
      }
      setMovie(data);
    } catch {
      setMovie(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRandomMovie();
  }, [loadRandomMovie]);

  const isFavorite = movie
    ? favorites.some((fav) => fav.id === movie.id)
    : false;

  const handleToggleFavorite = async () => {
    if (!movie) return;
    if (!user) {
      dispatch(openAuthModal());
      return;
    }
    if (isFavorite) {
      await dispatch(removeFavorite(movie.id));
    } else {
      await dispatch(addFavorite(movie.id));
      dispatch(fetchFavorites());
    }
  };

  const handleTrailer = () => {
    if (movie?.trailerUrl) {
      dispatch(openTrailerModal({ url: movie.trailerUrl, title: movie.title }));
    }
  };

  return (
    <section className={styles.section}>
      {!isLoading && movie && (
        <div className={styles.backdrop}>
          <img src={movie.backdropUrl || movie.posterUrl} alt={movie.title} />
        </div>
      )}

      <div className={styles.poster}>
        {isLoading ? (
          <Skeleton width="100%" height="100%" />
        ) : movie ? (
          <img src={movie.posterUrl} alt={movie.title} />
        ) : null}
      </div>

      <div className={styles.info}>
        {isLoading && (
          <>
            <div className={styles.skeletonMeta}>
              <Skeleton width="60px" height="24px" />
              <Skeleton width="80px" height="16px" />
              <Skeleton width="120px" height="16px" />
            </div>
            <Skeleton width="80%" height="48px" />
            <div className={styles.skeletonDescription}>
              <Skeleton width="100%" height="16px" />
              <Skeleton width="100%" height="16px" />
              <Skeleton width="90%" height="16px" />
              <Skeleton width="70%" height="16px" />
            </div>
            <div className={styles.actions}>
              <Skeleton width="140px" height="56px" />
              <Skeleton width="140px" height="56px" />
              <Skeleton width="56px" height="56px" />
              <Skeleton width="56px" height="56px" />
            </div>
          </>
        )}

        {!isLoading && movie && (
          <>
            <div className={styles.meta}>
              <Rating value={movie.tmdbRating} />
              <span>{movie.releaseYear}</span>
              <span>{(movie.genres || []).join(", ")}</span>
              <span>
                {Math.trunc(movie.runtime / 60)} ч {movie.runtime % 60} мин
              </span>
            </div>
            <h1 className={styles.title}>{movie.title}</h1>
            <p className={styles.description}>{movie.plot}</p>
            <div className={styles.actions}>
              <Button onClick={handleTrailer} disabled={!movie.trailerUrl}>
                Трейлер
              </Button>
              <Link to={`/movie/${movie.id}`}>
                <Button variant="secondary">О фильме</Button>
              </Link>
              <button
                className={`${styles.iconButton} ${isFavorite ? styles.favoriteActive : ""}`}
                onClick={handleToggleFavorite}
                aria-label={
                  isFavorite ? "Удалить из избранного" : "Добавить в избранное"
                }
                title={
                  isFavorite ? "Удалить из избранного" : "Добавить в избранное"
                }
                type="button"
              >
                <img
                  src="/img/icons/favourites.svg"
                  alt=""
                  className={styles.iconImage}
                />
              </button>
              <button
                className={styles.iconButton}
                onClick={loadRandomMovie}
                aria-label="Другой фильм"
                title="Другой фильм"
                type="button"
              >
                <img
                  src="/img/icons/reload.svg"
                  alt=""
                  className={styles.iconImage}
                />
              </button>
            </div>
          </>
        )}

        {!isLoading && !movie && (
          <p className={styles.error}>Не удалось загрузить фильм</p>
        )}
      </div>
    </section>
  );
};
