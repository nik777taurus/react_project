import React, { useEffect } from "react";
import { FiCheckCircle, FiAlertCircle, FiInfo, FiX } from "react-icons/fi";
import { useAppDispatch } from "../../../app/hooks";
import {
  removeToast,
  Toast as ToastType,
} from "../../../features/toasts/toastsSlice";
import styles from "./Toast.module.scss";

interface ToastProps {
  toast: ToastType;
}

const ICONS = {
  success: FiCheckCircle,
  error: FiAlertCircle,
  info: FiInfo,
};

const AUTO_HIDE_MS = 3000;

export const Toast: React.FC<ToastProps> = ({ toast }) => {
  const dispatch = useAppDispatch();
  const Icon = ICONS[toast.type];

  useEffect(() => {
    const timer = setTimeout(() => {
      dispatch(removeToast(toast.id));
    }, AUTO_HIDE_MS);

    return () => clearTimeout(timer);
  }, [toast.id, dispatch]);

  const handleClose = () => dispatch(removeToast(toast.id));

  return (
    <div className={`${styles.toast} ${styles[toast.type]}`} role="alert">
      <Icon size={20} className={styles.icon} />
      <span className={styles.message}>{toast.message}</span>
      <button
        className={styles.close}
        onClick={handleClose}
        aria-label="Закрыть"
      >
        <FiX size={16} />
      </button>
    </div>
  );
};
