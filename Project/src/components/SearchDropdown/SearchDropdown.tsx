import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { setSearchQuery } from "../../features/modals/modalsSlice";
import { moviesApi } from "../../api/moviesApi";
import { Movie } from "../../types";
import { Rating } from "../ui/Rating/Rating";
import { Skeleton } from "../ui/Skeleton/Skeleton";
import { delay } from "../../utils/delay";
import { useMediaQuery } from "../../utils/useMediaQuery";
import styles from "./SearchDropdown.module.scss";

const SEARCH_DELAY_MS = 600;
const LOADING_DELAY_MS = 600;

export const SearchDropdown: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const isMobile = useMediaQuery("(max-width: 870px)");
  const query = useAppSelector((state) => state.modals.searchQuery);

  const [results, setResults] = useState<Movie[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      setResults([]);
      setIsLoading(false);
      return;
    }

    let cancelled = false;
    setIsLoading(true);

    const timer = setTimeout(async () => {
      const startedAt = Date.now();
      try {
        const data = await moviesApi.getMovies({ title: trimmed, count: 10 });
        const elapsed = Date.now() - startedAt;
        if (elapsed < LOADING_DELAY_MS) {
          await delay(LOADING_DELAY_MS - elapsed);
        }
        if (!cancelled) setResults(data);
      } catch {
        if (!cancelled) setResults([]);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }, SEARCH_DELAY_MS);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query]);

  useEffect(() => {
    if (isMobile) return;
    const onMouseDown = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (dropdownRef.current?.contains(target)) return;
      if (target.closest("[data-search-wrapper]")) return;
      dispatch(setSearchQuery(""));
    };
    document.addEventListener("mousedown", onMouseDown);
    return () => document.removeEventListener("mousedown", onMouseDown);
  }, [dispatch, isMobile]);

  useEffect(() => {
    if (isMobile) return;
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") dispatch(setSearchQuery(""));
    };
    document.addEventListener("keydown", onEsc);
    return () => document.removeEventListener("keydown", onEsc);
  }, [dispatch, isMobile]);

  const handleSelect = (movieId: number) => {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    dispatch(setSearchQuery(""));
    navigate(`/movie/${movieId}`);
  };

  const trimmed = query.trim();

  if (isMobile) return null;

  return (
    <div
      className={styles.dropdown}
      ref={dropdownRef}
      onMouseDown={(e) => e.preventDefault()}
    >
      {isLoading &&
        Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} height="92px" />
        ))}

      {!isLoading && trimmed && results.length === 0 && (
        <p className={styles.empty}>Ничего не найдено</p>
      )}

      {!isLoading && results.length > 0 && (
        <div className={styles.results}>
          {results.map((movie) => (
            <button
              key={movie.id}
              className={styles.result}
              onClick={() => handleSelect(movie.id)}
            >
              <img
                src={movie.posterUrl}
                alt={movie.title}
                className={styles.poster}
              />
              <div className={styles.info}>
                <div className={styles.meta}>
                  <Rating value={movie.tmdbRating} size="small" />
                  <span>{movie.releaseYear}</span>
                  <span>{(movie.genres || []).join(", ")}</span>
                  <span>{movie.runtime} мин</span>
                </div>
                <span className={styles.resultTitle}>{movie.title}</span>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
