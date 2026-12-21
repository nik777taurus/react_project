import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { setSearchQuery } from "../../features/modals/modalsSlice";
import { moviesApi } from "../../api/moviesApi";
import { Movie } from "../../types";
import { Rating } from "../ui/Rating/Rating";
import { Skeleton } from "../ui/Skeleton/Skeleton";
import { delay } from "../../utils/delay";
import styles from "./SearchOverlay.module.scss";

const SEARCH_DELAY_MS = 600;
const LOADING_DELAY_MS = 600;

interface SearchOverlayProps {
  onClose: () => void;
}

export const SearchOverlay: React.FC<SearchOverlayProps> = ({ onClose }) => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const query = useAppSelector((state) => state.modals.searchQuery);

  const [results, setResults] = useState<Movie[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const overlayRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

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
    const onMouseDown = (e: MouseEvent) => {
      if (
        overlayRef.current &&
        !overlayRef.current.contains(e.target as Node)
      ) {
        dispatch(setSearchQuery(""));
        onClose();
      }
    };
    document.addEventListener("mousedown", onMouseDown);
    return () => document.removeEventListener("mousedown", onMouseDown);
  }, [dispatch, onClose]);

  useEffect(() => {
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        dispatch(setSearchQuery(""));
        onClose();
      }
    };
    document.addEventListener("keydown", onEsc);
    return () => document.removeEventListener("keydown", onEsc);
  }, [dispatch, onClose]);

  const handleSelect = (movieId: number) => {
    dispatch(setSearchQuery(""));
    onClose();
    navigate(`/movie/${movieId}`);
  };

  const handleClose = () => {
    if (query) {
      dispatch(setSearchQuery(""));
    } else {
      onClose();
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    dispatch(setSearchQuery(e.target.value));
  };

  const trimmed = query.trim();

  return (
    <div className={styles.overlay} ref={overlayRef}>
      <div className={styles.searchBar}>
        <img src="/img/icons/search.svg" alt="" className={styles.searchIcon} />
        <input
          ref={inputRef}
          id="search-input-overlay"
          type="text"
          className={styles.searchInput}
          placeholder="Поиск"
          value={query}
          onChange={handleChange}
        />
        <button
          className={styles.closeButton}
          onClick={handleClose}
          aria-label={query ? "Очистить" : "Закрыть"}
          type="button"
        >
          <img
            src="/img/icons/search-close.svg"
            alt=""
            className={styles.closeIcon}
          />
        </button>
      </div>

      {trimmed && (
        <div className={styles.dropdown}>
          {isLoading &&
            Array.from({ length: 1 }).map((_, i) => (
              <Skeleton key={i} width="295px" height="358px" />
            ))}

          {!isLoading && results.length === 0 && (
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
      )}
    </div>
  );
};
