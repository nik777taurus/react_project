import React from "react";
import ReactDOM from "react-dom/client";
import { Provider } from "react-redux";
import { BrowserRouter } from "react-router-dom";
import { store } from "./app/store";
import App from "./App";
import { setUnauthorizedHandler } from "./api/axiosInstance";
import { forceLogout } from "./features/auth/authSlice";
import { clearFavorites } from "./features/favorites/favoritesSlice";
import "./index.scss";
import { clearMockFavorites } from "./api/favoritesApi";

const rootElement = document.getElementById("root");

if (!rootElement) {
  throw new Error("Root element #root not found in index.html");
}

setUnauthorizedHandler(() => {
  store.dispatch(forceLogout());
  store.dispatch(clearFavorites());
  clearMockFavorites();
  localStorage.setItem("sessionExpired", "1");

  if (window.location.pathname !== "/") {
    window.location.href = "/";
  }
});

const root = ReactDOM.createRoot(rootElement);

root.render(
  <React.StrictMode>
    <Provider store={store}>
      <BrowserRouter
        future={{
          v7_startTransition: true,
          v7_relativeSplatPath: true,
        }}
      >
        <App />
      </BrowserRouter>
    </Provider>
  </React.StrictMode>,
);
