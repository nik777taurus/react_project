import React, { useEffect } from "react";
import { Routes, Route } from "react-router-dom";
import { Layout } from "./components/ui/Layout/Layout";
import { ErrorBoundary } from "./components/ErrorBoundary/ErrorBoundary";
import { PageTransition } from "./components/PageTransition/PageTransition";
import { HomePage } from "./pages/HomePage/HomePage";
import { GenresPage } from "./pages/GenresPage/GenresPage";
import { GenrePage } from "./pages/GenrePage/GenrePage";
import { MoviePage } from "./pages/MoviePage/MoviePage";
import { AccountPage } from "./pages/AccountPage/AccountPage";
import { fetchProfile } from "./features/auth/authSlice";
import { fetchFavorites } from "./features/favorites/favoritesSlice";
import { addToast } from "./features/toasts/toastsSlice";
import { useAppDispatch, useAppSelector } from "./app/hooks";

const NotFoundPage: React.FC = () => <div>404 — страница не найдена</div>;

const App: React.FC = () => {
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const isInitialized = useAppSelector((state) => state.auth.isInitialized);

  useEffect(() => {
    if (localStorage.getItem("sessionExpired") === "1") {
      dispatch(
        addToast({ type: "info", message: "Сессия истекла, войдите снова" }),
      );
      localStorage.removeItem("sessionExpired");
    }
  }, [dispatch]);

  useEffect(() => {
    dispatch(fetchProfile());
  }, [dispatch]);

  useEffect(() => {
    if (isInitialized && user) {
      dispatch(fetchFavorites());
    }
  }, [isInitialized, user, dispatch]);

  return (
    <Layout>
      <PageTransition>
        <ErrorBoundary>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/genres" element={<GenresPage />} />
            <Route path="/genres/:genre" element={<GenrePage />} />
            <Route path="/movie/:id" element={<MoviePage />} />
            <Route path="/account" element={<AccountPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </ErrorBoundary>
      </PageTransition>
    </Layout>
  );
};

export default App;
