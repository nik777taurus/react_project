import React from "react";
import { Link } from "react-router-dom";
import { Genre } from "../../types";
import styles from "./GenreCard.module.scss";

interface GenreCardProps {
  genre: Genre;
}

export const GenreCard: React.FC<GenreCardProps> = ({ genre }) => {
  return (
    <Link to={`/genres/${genre.slug}`} className={styles.card}>
      <img src={genre.image} alt={genre.name} loading="lazy" />
      <div className={styles.overlay} />
      <h3 className={styles.title}>{genre.name}</h3>
    </Link>
  );
};
