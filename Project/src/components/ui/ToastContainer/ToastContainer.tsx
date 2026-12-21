import React from "react";
import { useAppSelector } from "../../../app/hooks";
import { Toast } from "../Toast/Toast";
import styles from "./ToastContainer.module.scss";

export const ToastContainer: React.FC = () => {
  const toasts = useAppSelector((state) => state.toasts.items);

  if (toasts.length === 0) return null;

  return (
    <div className={styles.container}>
      {toasts.map((toast) => (
        <Toast key={toast.id} toast={toast} />
      ))}
    </div>
  );
};
