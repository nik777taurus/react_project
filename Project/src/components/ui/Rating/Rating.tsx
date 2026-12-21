import React from "react";
import styles from "./Rating.module.scss";

interface RatingProps {
  value: number;
  size?: "default" | "small";
}

export const Rating: React.FC<RatingProps> = ({ value, size = "default" }) => {
  const safeValue = typeof value === "number" && !isNaN(value) ? value : 0;

  const getVariant = (): string => {
    if (safeValue >= 8.5) return styles.gold;
    if (safeValue >= 7) return styles.success;
    if (safeValue >= 5) return styles.warning;
    return styles.danger;
  };

  return (
    <div
      className={`${styles.rating} ${getVariant()} ${size === "small" ? styles.small : ""}`}
    >
      <img src="/img/icons/star.svg" alt="" className={styles.star} />
      <span className={styles.value}>
        {safeValue.toFixed(1).replace(".", ",")}
      </span>
    </div>
  );
};
