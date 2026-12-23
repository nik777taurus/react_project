import React, { useEffect } from "react";
import { createPortal } from "react-dom";
import styles from "./Modal.module.scss";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
  variant?: "default" | "auth" | "search" | "trailer";
}

export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  children,
  variant = "default",
}) => {
  useEffect(() => {
    if (!isOpen) return;

    const onEsc = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onEsc);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onEsc);
      document.body.style.overflow = "";
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const radiusClass =
    variant === "auth"
      ? styles.radiusAuth
      : variant === "trailer"
        ? styles.radiusTrailer
        : variant === "search"
          ? styles.radiusSearch
          : "";

  const backdropClass = variant === "trailer" ? styles.backdropTrailer : "";

  const closeClass =
    variant === "auth" ? styles.closeAuth : styles.closeCompact;

  return createPortal(
    <div className={styles.overlay}>
      <div
        className={`${styles.backdrop} ${backdropClass}`}
        onClick={onClose}
      />
      <div className={styles.modalWrapper}>
        <div className={`${styles.content} ${radiusClass}`}>{children}</div>
        <button
          className={`${styles.close} ${closeClass}`}
          onClick={onClose}
          aria-label="Закрыть"
        >
          <img
            src="/img/icons/close-large.svg"
            alt=""
            className={styles.closeIcon}
          />
        </button>
      </div>
    </div>,
    document.body,
  );
};
