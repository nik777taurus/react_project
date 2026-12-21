import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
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
import { Rating } from "../../components/ui/Rating/Rating";
import { Button } from "../../components/ui/Button/Button";
import { Skeleton } from "../../components/ui/Skeleton/Skeleton";
import { delay } from "../../utils/delay";
import styles from "./MoviePage.module.scss";

const LOADING_DELAY_MS = 600;

export const MoviePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const favorites = useAppSelector((state) => state.favorites.movies);

  const [movie, setMovie] = useState<Movie | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!id) return;
    setIsLoading(true);
    setError(false);

    const load = async () => {
      const startedAt = Date.now();
      try {
        const data = await moviesApi.getMovieById(id);
        const elapsed = Date.now() - startedAt;
        if (elapsed < LOADING_DELAY_MS) {
          await delay(LOADING_DELAY_MS - elapsed);
        }
        setMovie(data);
      } catch {
        setError(true);
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, [id]);

  if (isLoading) {
    return (
      <div className={styles.page}>
        <div className={styles.skeletonHero}>
          <div className={styles.skeletonInfo}>
            <div className={styles.skeletonMeta}>
              <Skeleton width="70px" height="32px" />
              <Skeleton width="60px" height="20px" />
              <Skeleton width="120px" height="20px" />
              <Skeleton width="80px" height="20px" />
            </div>
            <Skeleton width="80%" height="56px" />
            <Skeleton width="50%" height="24px" />
            <div className={styles.skeletonDescription}>
              <Skeleton width="100%" height="24px" />
              <Skeleton width="100%" height="24px" />
              <Skeleton width="90%" height="24px" />
              <Skeleton width="70%" height="24px" />
            </div>
            <div className={styles.skeletonActions}>
              <Skeleton width="160px" height="56px" />
              <Skeleton width="56px" height="56px" />
            </div>
          </div>
          <Skeleton width="320px" height="480px" />
        </div>

        <section className={styles.details}>
          <Skeleton width="200px" height="48px" />
          <div className={styles.skeletonDetailsGrid}>
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className={styles.skeletonDetailRow}>
                <Skeleton width="40%" height="24px" />
                <Skeleton width="50%" height="24px" />
              </div>
            ))}
          </div>
        </section>
      </div>
    );
  }

  if (error || !movie) return <p className={styles.error}>Фильм не найден</p>;

  const isFavorite = favorites.some((fav) => fav.id === movie.id);

  const handleToggleFavorite = async () => {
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
    if (movie.trailerUrl) {
      dispatch(openTrailerModal({ url: movie.trailerUrl, title: movie.title }));
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.hero}>
        <div className={styles.poster}>
          <img src={movie.posterUrl} alt={movie.title} />
        </div>

        <div className={styles.info}>
          <div className={styles.meta}>
            <Rating value={movie.tmdbRating} />
            <span>{movie.releaseYear}</span>
            <span>{(movie.genres || []).join(", ")}</span>
            <span>{movie.runtime} мин</span>
          </div>

          <h1 className={styles.title}>{movie.title}</h1>
          <p className={styles.originalTitle}>{movie.originalTitle}</p>
          <p className={styles.description}>{movie.plot}</p>

          <div className={styles.actions}>
            <Button onClick={handleTrailer} disabled={!movie.trailerUrl}>
              Трейлер
            </Button>
            <button
              className={`${styles.favoriteButton} ${isFavorite ? styles.active : ""}`}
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
                className={styles.favoriteIcon}
              />
            </button>
          </div>
        </div>
      </div>

      <section className={styles.details}>
        <h2 className={styles.detailsTitle}>О фильме</h2>
        <dl className={styles.detailsGrid}>
          <div>
            <dt>Язык оригинала</dt>
            <dd>{movie.language}</dd>
          </div>
          <div>
            <dt>Бюджет</dt>
            <dd>{movie.budget ? `${movie.budget} $` : "—"}</dd>
          </div>
          <div>
            <dt>Выручка</dt>
            <dd>{movie.revenue ? `${movie.revenue} $` : "—"}</dd>
          </div>
          <div>
            <dt>Режиссёр</dt>
            <dd>{movie.director || "—"}</dd>
          </div>
          <div>
            <dt>Продакшн</dt>
            <dd>{movie.production || "—"}</dd>
          </div>
          <div>
            <dt>Награды</dt>
            <dd>{movie.awardsSummary || "—"}</dd>
          </div>
        </dl>
      </section>
    </div>
  );
};
