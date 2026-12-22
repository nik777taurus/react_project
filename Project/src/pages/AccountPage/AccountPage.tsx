import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { logoutUser } from "../../features/auth/authSlice";
import {
  clearFavorites,
  fetchFavorites,
  removeFavorite,
} from "../../features/favorites/favoritesSlice";
import { openAuthModal } from "../../features/modals/modalsSlice";
import { MovieCard } from "../../components/MovieCard/MovieCard";
import { Button } from "../../components/ui/Button/Button";
import { Skeleton } from "../../components/ui/Skeleton/Skeleton";
import styles from "./AccountPage.module.scss";

type Tab = "favorites" | "settings";

const LOADING_DELAY_MS = 600;

export const AccountPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const user = useAppSelector((state) => state.auth.user);
  const favorites = useAppSelector((state) => state.favorites.movies);
  const favoritesStatus = useAppSelector((state) => state.favorites.status);
  const isInitialized = useAppSelector((state) => state.auth.isInitialized);

  const [activeTab, setActiveTab] = useState<Tab>("favorites");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setIsLoading(true);
    const timer = setTimeout(() => setIsLoading(false), LOADING_DELAY_MS);
    return () => clearTimeout(timer);
  }, [activeTab]);

  useEffect(() => {
    if (isInitialized && !user) {
      dispatch(openAuthModal());
      navigate("/", { replace: true });
    }
  }, [isInitialized, user, dispatch, navigate]);

  useEffect(() => {
    if (user) {
      dispatch(fetchFavorites());
    }
  }, [user, dispatch]);

  if (!user) return null;

  const handleLogout = async () => {
    const result = await dispatch(logoutUser());
    if (logoutUser.fulfilled.match(result)) {
      dispatch(clearFavorites());
      navigate("/", { replace: true });
    }
  };

  const handleRemoveFavorite = async (movieId: number) => {
    await dispatch(removeFavorite(movieId));
  };

  const initials =
    `${user.name?.[0] ?? ""}${user.surname?.[0] ?? ""}`.toUpperCase();
  const fullName = `${user.name ?? ""} ${user.surname ?? ""}`.trim();

  const isFavoritesLoading = isLoading && favorites.length > 0;
  const isSettingsLoading = isLoading;

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Мой аккаунт</h1>

      <div className={styles.tabs}>
        <button
          className={`${styles.tab} ${activeTab === "favorites" ? styles.activeTab : ""}`}
          onClick={() => setActiveTab("favorites")}
        >
          <img
            src="/img/icons/favourites.svg"
            alt=""
            className={styles.tabIcon}
          />
          <span className={styles.tabTextFull}>Избранные фильмы</span>
          <span className={styles.tabTextShort}>Избранное</span>
        </button>
        <button
          className={`${styles.tab} ${activeTab === "settings" ? styles.activeTab : ""}`}
          onClick={() => setActiveTab("settings")}
        >
          <img
            src="/img/icons/profile-logout.svg"
            alt=""
            className={styles.tabIcon}
          />
          <span className={styles.tabTextFull}>Настройки аккаунта</span>
          <span className={styles.tabTextShort}>Настройки</span>
        </button>
      </div>

      {activeTab === "favorites" && (
        <div className={styles.content}>
          {isFavoritesLoading ? (
            <div className={styles.grid}>
              {favorites.map((movie) => (
                <div key={movie.id} className={styles.skeletonCard}>
                  <Skeleton width="100%" height="100%" />
                </div>
              ))}
            </div>
          ) : favorites.length === 0 ? (
            <p className={styles.empty}>
              Вы ещё не добавили ни одного фильма в избранное
            </p>
          ) : (
            <div className={styles.grid}>
              {favorites.map((movie) => (
                <MovieCard
                  key={movie.id}
                  movie={movie}
                  variant="favorite"
                  onRemove={handleRemoveFavorite}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === "settings" && (
        <div className={styles.content}>
          {isSettingsLoading ? (
            <>
              <div className={styles.profile}>
                {Array.from({ length: 2 }).map((_, i) => (
                  <div key={i} className={styles.skeletonProfileItem}>
                    <Skeleton width="60px" height="60px" borderRadius="50%" />
                    <div className={styles.skeletonProfileInfo}>
                      <Skeleton width="120px" height="24px" />
                      <Skeleton width="200px" height="32px" />
                    </div>
                  </div>
                ))}
              </div>
              <Skeleton width="262px" height="56px" />
            </>
          ) : (
            <>
              <div className={styles.profile}>
                <div className={styles.profileItem}>
                  <div className={styles.profileAvatar}>{initials}</div>
                  <div className={styles.profileInfo}>
                    <span className={styles.profileLabel}>Имя Фамилия</span>
                    <span className={styles.profileValue}>{fullName}</span>
                  </div>
                </div>

                <div className={styles.profileItem}>
                  <div className={styles.profileAvatar}>
                    <img
                      src="/img/icons/mail.svg"
                      alt=""
                      className={styles.profileIcon}
                    />
                  </div>
                  <div className={styles.profileInfo}>
                    <span className={styles.profileLabel}>
                      Электронная почта
                    </span>
                    <span className={styles.profileValue}>{user.email}</span>
                  </div>
                </div>
              </div>

              <Button
                variant="primary"
                onClick={handleLogout}
                className={styles.logoutButton}
              >
                Выйти из аккаунта
              </Button>
            </>
          )}
        </div>
      )}
    </div>
  );
};
