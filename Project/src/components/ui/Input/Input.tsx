import React, { InputHTMLAttributes } from "react";
import styles from "./Input.module.scss";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  hasError?: boolean;
}

export const Input: React.FC<InputProps> = ({
  hasError = false,
  className = "",
  ...props
}) => {
  return (
    <input
      className={`${styles.input} ${hasError ? styles.error : ""} ${className}`}
      {...props}
    />
  );
};
