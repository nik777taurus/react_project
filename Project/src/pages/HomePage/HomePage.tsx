import React from "react";
import { RandomMovie } from "../../components/RandomMovie/RandomMovie";
import { TopMovies } from "../../components/TopMovies/TopMovies";
import styles from "./HomePage.module.scss";

export const HomePage: React.FC = () => (
  <div className={styles.page}>
    <RandomMovie />
    <TopMovies />
  </div>
);
