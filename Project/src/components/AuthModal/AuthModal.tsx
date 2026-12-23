import React, { useState, useEffect } from "react";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { closeModal } from "../../features/modals/modalsSlice";
import { loginUser, registerUser } from "../../features/auth/authSlice";
import { fetchFavorites } from "../../features/favorites/favoritesSlice";
import { Button } from "../ui/Button/Button";
import { Input } from "../ui/Input/Input";
import { Modal } from "../ui/Modal/Modal";
import { addToast } from "../../features/toasts/toastsSlice";
import styles from "./AuthModal.module.scss";

type Mode = "login" | "register" | "success";

interface FormData {
  email: string;
  password: string;
  confirmPassword: string;
  name: string;
  surname: string;
}

const EMPTY_FORM: FormData = {
  email: "",
  password: "",
  confirmPassword: "",
  name: "",
  surname: "",
};

export const AuthModal: React.FC = () => {
  const dispatch = useAppDispatch();
  const isOpen = useAppSelector((state) => state.modals.activeModal === "auth");
  const { user, status, error } = useAppSelector((state) => state.auth);

  const [mode, setMode] = useState<Mode>("login");
  const [form, setForm] = useState<FormData>(EMPTY_FORM);
  const [errors, setErrors] = useState<
    Partial<Record<keyof FormData, boolean>>
  >({});

  useEffect(() => {
    if (user) {
      dispatch(closeModal());
      dispatch(fetchFavorites());
      setForm(EMPTY_FORM);
      setErrors({});
      setMode("login");
    }
  }, [user, dispatch]);

  useEffect(() => {
    if (status === "succeeded" && mode === "register") {
      setMode("success");
    }
  }, [status, mode]);

  useEffect(() => {
    if (!isOpen) {
      setMode("login");
      setForm(EMPTY_FORM);
      setErrors({});
    }
  }, [isOpen]);

  const handleChange =
    (field: keyof FormData) => (event: React.ChangeEvent<HTMLInputElement>) => {
      setForm((prev) => ({ ...prev, [field]: event.target.value }));
      setErrors((prev) => ({ ...prev, [field]: false }));
    };

  const validate = (): boolean => {
    const required: (keyof FormData)[] =
      mode === "login"
        ? ["email", "password"]
        : ["email", "password", "confirmPassword", "name", "surname"];

    const next: Partial<Record<keyof FormData, boolean>> = {};
    required.forEach((field) => {
      if (!form[field].trim()) next[field] = true;
    });

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();

    if (
      mode === "register" &&
      form.password &&
      form.confirmPassword &&
      form.password !== form.confirmPassword
    ) {
      setErrors((prev) => ({ ...prev, password: true, confirmPassword: true }));
      dispatch(addToast({ type: "error", message: "Пароли должны совпадать" }));
      return;
    }

    if (!validate()) {
      dispatch(
        addToast({ type: "error", message: "Заполните все обязательные поля" }),
      );
      return;
    }

    if (mode === "login") {
      dispatch(loginUser({ email: form.email, password: form.password }));
    } else if (mode === "register") {
      dispatch(
        registerUser({
          email: form.email,
          password: form.password,
          name: form.name,
          surname: form.surname,
        }),
      );
    }
  };

  const switchToLogin = () => {
    setMode("login");
    setErrors({});
  };

  const switchToRegister = () => {
    setMode("register");
    setErrors({});
  };

  const isLoading = status === "loading";

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => dispatch(closeModal())}
      variant="auth"
    >
      <div className={styles.wrapper}>
        <img
          src="/img/logos/logo-dark.png"
          alt="BK Маруся"
          className={styles.logo}
        />

        {mode === "success" && (
          <div className={styles.successWrapper}>
            <h2 className={styles.successTitle}>Регистрация завершена</h2>
            <p className={styles.successText}>
              Используйте вашу электронную почту для входа
            </p>
            <Button onClick={switchToLogin}>Войти</Button>
          </div>
        )}

        {mode !== "success" && (
          <form className={styles.form} onSubmit={handleSubmit} noValidate>
            {mode === "register" && (
              <h2 className={styles.title}>Регистрация</h2>
            )}

            <div className={styles.inputWrapper}>
              <img
                src={
                  errors.email
                    ? "/img/icons/mail-error.svg"
                    : "/img/icons/mail-modal.svg"
                }
                alt=""
                className={styles.inputIcon}
              />
              <Input
                id="auth-email"
                type="email"
                placeholder="Электронная почта"
                value={form.email}
                onChange={handleChange("email")}
                hasError={errors.email}
                className={errors.email ? styles.inputError : ""}
              />
            </div>

            {mode === "register" && (
              <>
                <div className={styles.inputWrapper}>
                  <img
                    src={
                      errors.name
                        ? "/img/icons/profile-error.svg"
                        : "/img/icons/profile-modal.svg"
                    }
                    alt=""
                    className={styles.inputIcon}
                  />
                  <Input
                    id="auth-name"
                    placeholder="Имя"
                    value={form.name}
                    onChange={handleChange("name")}
                    hasError={errors.name}
                    className={errors.name ? styles.inputError : ""}
                  />
                </div>
                <div className={styles.inputWrapper}>
                  <img
                    src={
                      errors.surname
                        ? "/img/icons/profile-error.svg"
                        : "/img/icons/profile-modal.svg"
                    }
                    alt=""
                    className={styles.inputIcon}
                  />
                  <Input
                    id="auth-surname"
                    placeholder="Фамилия"
                    value={form.surname}
                    onChange={handleChange("surname")}
                    hasError={errors.surname}
                    className={errors.surname ? styles.inputError : ""}
                  />
                </div>
              </>
            )}

            <div className={styles.inputWrapper}>
              <img
                src={
                  errors.password
                    ? "/img/icons/key-error.svg"
                    : "/img/icons/key.svg"
                }
                alt=""
                className={styles.inputIcon}
              />
              <Input
                id="auth-password"
                type="password"
                placeholder="Пароль"
                value={form.password}
                onChange={handleChange("password")}
                hasError={errors.password}
                className={errors.password ? styles.inputError : ""}
              />
            </div>

            {mode === "register" && (
              <div className={styles.inputWrapper}>
                <img
                  src={
                    errors.confirmPassword
                      ? "/img/icons/key-error.svg"
                      : "/img/icons/key.svg"
                  }
                  alt=""
                  className={styles.inputIcon}
                />
                <Input
                  id="auth-confirm-password"
                  type="password"
                  placeholder="Подтвердите пароль"
                  value={form.confirmPassword}
                  onChange={handleChange("confirmPassword")}
                  hasError={errors.confirmPassword}
                  className={errors.confirmPassword ? styles.inputError : ""}
                />
              </div>
            )}

            {error && <p className={styles.error}>{error}</p>}

            <Button type="submit" disabled={isLoading}>
              {isLoading
                ? "Загрузка..."
                : mode === "login"
                  ? "Войти"
                  : "Зарегистрироваться"}
            </Button>

            <button
              type="button"
              className={styles.link}
              onClick={mode === "login" ? switchToRegister : switchToLogin}
            >
              {mode === "login" ? "Регистрация" : "У меня есть пароль"}
            </button>
          </form>
        )}
      </div>
    </Modal>
  );
};
