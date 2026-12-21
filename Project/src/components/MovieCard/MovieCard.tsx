import React from "react";
import { Link } from "react-router-dom";
import { Movie } from "../../types";
import { Rating } from "../ui/Rating/Rating";
import styles from "./MovieCard.module.scss";

interface MovieCardProps {
  movie: Movie;
  variant?: "default" | "top" | "genre" | "favorite";
  onRemove?: (movieId: number) => void;
}

export const MovieCard: React.FC<MovieCardProps> = ({
  movie,
  variant = "default",
  onRemove,
}) => {
  const hideMeta =
    variant === "top" || variant === "genre" || variant === "favorite";
  const showRemove = variant === "favorite" && onRemove;

  const handleRemove = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onRemove?.(movie.id);
  };

  return (
    <Link to={`/movie/${movie.id}`} className={styles.card}>
      <div className={styles.poster}>
        <img src={movie.posterUrl} alt={movie.title} loading="lazy" />
        {!hideMeta && (
          <div className={styles.rating}>
            <Rating value={movie.tmdbRating} />
          </div>
        )}
        {showRemove && (
          <button
            className={styles.removeButton}
            onClick={handleRemove}
            aria-label="Удалить из избранного"
            title="Удалить из избранного"
            type="button"
          >
            <img
              src="/img/icons/close-small.svg"
              alt=""
              className={styles.removeIcon}
            />
          </button>
        )}
      </div>
      {!hideMeta && <h3 className={styles.title}>{movie.title}</h3>}
    </Link>
  );
};
