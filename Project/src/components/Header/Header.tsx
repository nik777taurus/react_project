import React, { useRef, useState } from "react";
import { Link, NavLink, useNavigate, useLocation } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import {
  openAuthModal,
  setSearchQuery,
} from "../../features/modals/modalsSlice";
import { SearchDropdown } from "../SearchDropdown/SearchDropdown";
import { SearchOverlay } from "../SearchOverlay/SearchOverlay";
import styles from "./Header.module.scss";

export const Header: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const user = useAppSelector((state) => state.auth.user);
  const activeModal = useAppSelector((state) => state.modals.activeModal);
  const searchQuery = useAppSelector((state) => state.modals.searchQuery);

  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);

  const isAccountActive = location.pathname === "/account";
  const isAuthModalOpen = activeModal === "auth";

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    dispatch(setSearchQuery(e.target.value));
  };

  const handleSearchClear = () => {
    dispatch(setSearchQuery(""));
  };

  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <Link to="/" className={styles.logo} aria-label="На главную">
          <img
            src="/img/logos/logo-light.png"
            alt="BK Маруся"
            className={styles.logoImage}
          />
        </Link>

        <div className={styles.centerGroup}>
          <nav className={styles.nav}>
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                `${styles.navLink} ${styles.navLinkHome} ${isActive ? styles.active : ""}`
              }
            >
              Главная
            </NavLink>

            <NavLink
              to="/genres"
              className={({ isActive }) =>
                `${styles.navLink} ${styles.navLinkGenres} ${isActive ? styles.active : ""}`
              }
              aria-label="Жанры"
            >
              <img
                src="/img/icons/genres.svg"
                alt=""
                className={styles.navIcon}
              />
              <span className={styles.navText}>Жанры</span>
            </NavLink>
          </nav>

          <div className={styles.searchWrapper} data-search-wrapper>
            <img
              src="/img/icons/search.svg"
              alt=""
              className={styles.searchIcon}
              onMouseDown={(e) => {
                e.preventDefault();
                inputRef.current?.focus();
              }}
            />
            <input
              ref={inputRef}
              id="search-input"
              type="text"
              className={styles.searchInput}
              placeholder="Поиск"
              value={searchQuery}
              onChange={handleSearchChange}
            />
            {searchQuery && (
              <button
                className={styles.searchDeleteButton}
                onClick={handleSearchClear}
                aria-label="Очистить поиск"
                type="button"
              >
                <img
                  src="/img/icons/search-close.svg"
                  alt=""
                  className={styles.searchDeleteIcon}
                />
              </button>
            )}
            {searchQuery.trim() && <SearchDropdown />}
          </div>

          <button
            className={styles.searchIconButton}
            onClick={() => setIsMobileSearchOpen(true)}
            aria-label="Поиск"
          >
            <img
              src="/img/icons/search.svg"
              alt=""
              className={styles.mobileIcon}
            />
          </button>
        </div>

        {user ? (
          <button
            className={`${styles.userButton} ${isAccountActive ? styles.active : ""}`}
            onClick={() => navigate("/account")}
            aria-label="Аккаунт"
          >
            <img
              src="/img/icons/profile-login.svg"
              alt=""
              className={styles.mobileIcon}
            />
            <span className={styles.buttonText}>{user.surname}</span>
          </button>
        ) : (
          <button
            className={`${styles.loginButton} ${isAuthModalOpen ? styles.active : ""}`}
            onClick={() => dispatch(openAuthModal())}
            aria-label="Войти"
          >
            <img
              src="/img/icons/profile-logout.svg"
              alt=""
              className={styles.mobileIcon}
            />
            <span className={styles.buttonText}>Войти</span>
          </button>
        )}
      </div>

      {isMobileSearchOpen && (
        <SearchOverlay onClose={() => setIsMobileSearchOpen(false)} />
      )}
    </header>
  );
};
