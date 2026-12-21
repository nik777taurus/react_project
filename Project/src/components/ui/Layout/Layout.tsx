import React from "react";
import { Header } from "../../Header/Header";
import { Footer } from "../../Footer/Footer";
import { AuthModal } from "../../AuthModal/AuthModal";
import { TrailerModal } from "../../TrailerModal/TrailerModal";
import { ToastContainer } from "../ToastContainer/ToastContainer";
import styles from "./Layout.module.scss";

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => (
  <div className={styles.layout}>
    <Header />
    <main className={styles.main}>{children}</main>
    <Footer />
    <AuthModal />
    <TrailerModal />
    <ToastContainer />
  </div>
);
