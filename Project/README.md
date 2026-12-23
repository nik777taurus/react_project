# 🎬 BK Маруся — онлайн-платформа для поиска фильмов

Дипломная работа по курсу **«React.js»** от Skillbox.  
Бета-версия стримингового сервиса от VK Маруси: поиск фильмов, жанры, избранное, трейлеры и авторизация.

---

## 📋 Содержание

- [Стек](#-стек)
- [Функционал](#-функционал)
- [Установка и запуск](#-установка-и-запуск)
- [Переменные окружения](#-переменные-окружения)
- [Мок-режим](#-мок-режим)
- [Структура проекта](#-структура-проекта)
- [Тестирование](#-тестирование)
- [Сборка](#-сборка)
- [API](#-api)
- [Особенности реализации](#-особенности-реализации)
- [Автор](#-автор)

---

## 🛠 Стек

| Технология                       | Версия | Назначение                        |
| -------------------------------- | ------ | --------------------------------- |
| **React**                        | 18.2   | UI-библиотека                     |
| **TypeScript**                   | 4.9.5  | Типизация                         |
| **Redux Toolkit**                | 1.9.7  | Управление состоянием             |
| **React Redux**                  | 8.1.3  | Связка React + Redux              |
| **React Router**                 | 6.20.1 | Маршрутизация                     |
| **Axios**                        | 1.6.2  | HTTP-запросы                      |
| **SCSS (CSS Modules)**           | 1.69.5 | Стилизация                        |
| **React Icons**                  | —      | Иконки (до замены на SVG из кита) |
| **Jest + React Testing Library** | —      | Тестирование                      |

**Без UI-библиотек** (Bootstrap, MaterialUI и др.) — всё на чистом CSS/SCSS.

---

## 🎯 Функционал

### Страницы

- **Главная** (`/`) — случайный фильм (с кнопкой «другой»), топ-10 фильмов по рейтингу.
- **Жанры** (`/genres`) — сетка жанров по ответу `GET /movie/genres` (подписи и картинки — из локального словаря `genresData`).
- **Жанр** (`/genres/:genre`) — фильмы жанра с кнопкой «Показать ещё» (по 10).
- **Фильм** (`/movie/:id`) — детальная информация, трейлер, кнопка избранного.
- **Аккаунт** (`/account`) — две вкладки: «Избранные фильмы» и «Настройки аккаунта».

### Компоненты

- **`Header`** — логотип, навигация, поиск (desktop: инпут, mobile: иконка → overlay), кнопка входа / **фамилия пользователя** (после авторизации).
- **`Footer`** — 4 иконки соцсетей (VK, YouTube, OK, Telegram).
- **`RandomMovie`** — hero-секция со случайным фильмом, скелетоны, фиксированная высота.
- **`TopMovies`** — топ-10 фильмов с номерами, горизонтальный скролл на mobile.
- **`MovieCard`** — 4 варианта: `default`, `top`, `genre`, `favorite` (с кнопкой удаления).
- **`GenreCard`** — карточки жанров.
- **`SearchDropdown`** — desktop-дропдаун (5 результатов по высоте, скролл, мета + название).
- **`SearchOverlay`** — mobile-поиск (overlay-инпут + горизонтальный список карточек).
- **`AuthModal`** — вход/регистрация/`success` (3 режима, валидация, замена иконок на error-версии).
- **`TrailerModal`** — YouTube IFrame API + свои кнопки Play/Pause + название фильма.
- **`ToastContainer`** — 10 типов тостов (ошибки API, сессия истекла, успех).
- **`ErrorBoundary`** — ловит ошибки рендера.
- **`PageTransition`** — анимации переходов между страницами.

### Функции

- **Авторизация** (cookie-сессия) — вход, регистрация, выход, `fetchProfile` при загрузке.
- **Избранное** — добавление/удаление, сохранение в `localStorage` (мок-режим).
- **Поиск** — серверный (`?title=`) с debounce 600 мс.
- **Случайный фильм** — кнопка обновления, скелетоны.
- **Трейлер** — YouTube IFrame API, автоплей, свои кнопки.
- **Жанры** — загрузка через `moviesApi.getGenres()` (список жанров с сервера), перевод на русский и картинки — из локального словаря `genresData`.

### Особенности

- **Адаптивная вёрстка** — брейкпоинты 1440px / 870px / 768px / 480px.
- **Тёмная тема** — градиентный фон, акценты `#67a5eb` / `#dc5dfc`.
- **Скелетоны** — на всех страницах с искусственной задержкой 600–700 мс.
- **Анимации** — переходы между страницами (`PageTransition`), hover-эффекты, модалки.
- **Fallback на моки** — при падении БД API (P1001) или `ERR_NETWORK`.

---

## 🚀 Установка и запуск

### 1. Клонируйте репозиторий

```bash
git clone <URL_репозитория>
cd cinemaguide
```

### 2. Установите зависимости

```bash
npm install
```

### 3. Создайте `.env`

Скопируйте `.env.example` в `.env`:

```bash
cp .env.example .env
```

Или в Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Или создайте вручную (содержимое — см. [Переменные окружения](#-переменные-окружения)).

### 4. Запустите dev-сервер

```bash
npm start
```

Приложение откроется на [http://localhost:3000](http://localhost:3000).

---

## ⚙️ Переменные окружения

| Переменная              | Описание                                   | По умолчанию                      |
| ----------------------- | ------------------------------------------ | --------------------------------- |
| `REACT_APP_API_URL`     | URL API-сервера                            | `https://cinemaguide.skillbox.cc` |
| `REACT_APP_FORCE_MOCKS` | Форсировать мок-режим (все запросы → моки) | `false`                           |

**Пример `.env`:**

```env
REACT_APP_API_URL=https://cinemaguide.skillbox.cc
REACT_APP_FORCE_MOCKS=false
```

> ⚠️ **После изменения `.env` перезапустите `npm start`** — CRA читает `.env` только при старте.

---

## 🎭 Мок-режим

Приложение работает **с реальным API** Skillbox, но **при падении БД** (или по желанию) переключается на **моки**.

### Когда срабатывает fallback

- **`P1001`** (Prisma: БД недоступна) — API возвращает `200` с `{ code: 'P1001' }`.
- **`ERR_NETWORK`** — сетевая ошибка.
- **`5xx`** — сервер упал.

> `400` и `401` — реальные ошибки (неверный пароль, неверные данные, гость) — **пробрасываются** как ошибки, fallback на моки **не** срабатывает.

### Моки

- **`public/mock/movies.json`** — 10 фильмов.
- **`public/mock/top10.json`** — 10 фильмов для топа.
- **`localStorage`**:
  - `mockUser` — мок-пользователь.
  - `mockFavorites` — id избранных фильмов.

### Как включить мок-режим принудительно

В `.env` установите:

```env
REACT_APP_FORCE_MOCKS=true
```

Перезапустите `npm start` — все запросы будут отклоняться с `ERR_NETWORK`, fallback на моки сработает автоматически.

### Как отключить

```env
REACT_APP_FORCE_MOCKS=false
```

Перезапустите `npm start` — запросы пойдут на реальный API.

### Очистка моков

При переходе на реальный API — очистите `localStorage` (DevTools → Application → Local Storage → Clear). Или в консоли:

```javascript
localStorage.removeItem("mockUser");
localStorage.removeItem("mockFavorites");
```

---

## 📁 Структура проекта

```
cinemaguide/
├── public/
│   ├── img/
│   │   ├── genres/       # 20 картинок жанров
│   │   ├── icons/        # SVG-иконки (search, heart, etc.)
│   │   └── logos/        # logo-light.png, logo-dark.png
│   ├── mock/
│   │   ├── movies.json   # 10 фильмов для моков
│   │   └── top10.json    # 10 фильмов для топа
│   └── index.html
├── src/
│   ├── api/              # axiosInstance, authApi, moviesApi, favoritesApi
│   ├── app/              # store, hooks
│   ├── components/
│   │   ├── ui/           # Button, Input, Loader, Modal, Rating, Skeleton, Layout, ToastContainer
│   │   ├── Header/       # шапка
│   │   ├── Footer/       # подвал
│   │   ├── MovieCard/    # карточка фильма (4 варианта)
│   │   ├── GenreCard/    # карточка жанра
│   │   ├── RandomMovie/  # случайный фильм
│   │   ├── TopMovies/    # топ-10
│   │   ├── SearchDropdown/  # desktop-поиск
│   │   ├── SearchOverlay/   # mobile-поиск
│   │   ├── AuthModal/    # модалка авторизации
│   │   ├── TrailerModal/ # модалка трейлера
│   │   ├── PageTransition/  # анимации переходов
│   │   └── ErrorBoundary/   # ловит ошибки рендера
│   ├── features/
│   │   ├── auth/         # authSlice (login, register, logout, fetchProfile)
│   │   ├── favorites/    # favoritesSlice
│   │   ├── modals/       # modalsSlice (auth, search, trailer, searchQuery)
│   │   └── toasts/       # toastsSlice (addToast, removeToast)
│   ├── pages/
│   │   ├── HomePage/
│   │   ├── GenresPage/
│   │   ├── GenrePage/
│   │   ├── MoviePage/
│   │   └── AccountPage/
│   ├── types/            # Movie, User, Genre, AuthCredentials, RegisterData
│   ├── utils/            # youtube, genresData, delay, useMediaQuery
│   ├── App.tsx           # роутинг + ErrorBoundary + PageTransition
│   ├── index.tsx         # точка входа
│   └── index.scss        # глобальные стили + CSS-переменные
├── .env                  # не коммитится (в .gitignore)
├── .env.example          # шаблон для коммита
├── .gitignore
├── package.json
├── tsconfig.json
└── README.md
```

---

## 🧪 Тестирование

```bash
npm test -- --watchAll=false
```

**Что проверяется** (9 файлов, 74 теста):

| Файл                                            | Тестов | Покрытие                                                                                                  |
| ----------------------------------------------- | ------ | --------------------------------------------------------------------------------------------------------- |
| `src/utils/youtube.test.ts`                     | 16     | `getEmbedUrl`, `getYouTubeThumbnail`, `getYouTubeId`                                                      |
| `src/utils/genresData.test.ts`                  | 8      | `genresData`, `getGenreSlugByName`, `getGenreNameBySlug`, `getGenreBySlug`                                |
| `src/features/auth/authSlice.test.ts`           | 7      | `loginUser`, `registerUser`, `logoutUser`, `forceLogout`                                                  |
| `src/features/favorites/favoritesSlice.test.ts` | 5      | `fetchFavorites`, `addFavorite`, `removeFavorite`, `clearFavorites`                                       |
| `src/features/modals/modalsSlice.test.ts`       | 5      | `openAuthModal`, `openSearchModal`, `openTrailerModal`, `closeModal`, `setSearchQuery`                    |
| `src/api/authApi.test.ts`                       | 10     | `login`, `register`, `getProfile`, `logout` — успех / fallback / 400 / 401 / 503                          |
| `src/api/moviesApi.test.ts`                     | 10     | `getMovies`, `getTopMovies`, `getMovieById`, `getRandomMovie`, `getGenres` — успех / P1001 / пустой ответ |
| `src/api/favoritesApi.test.ts`                  | 6      | `getFavorites`, `addFavorite`, `removeFavorite`, `clearMockFavorites` — успех / 401                       |
| `src/components/ui/Rating/Rating.test.tsx`      | 7      | `Rating` (варианты, `small`, `NaN`)                                                                       |

**Тесты проходят в обоих режимах** — обычном и мок-режиме (они не зависят от `.env`, мокают `axios` через `jest.mock`).

**Запуск одного теста**:

```bash
npm test -- --watchAll=false --testNamePattern="authSlice"
```

**С покрытием**:

```bash
npm test -- --watchAll=false --coverage
```

---

## 🏗 Сборка

```bash
npm run build
```

Создаёт папку `build/` с оптимизированной production-сборкой.

**Запуск production-сборки локально**:

```bash
npx serve -s build
```

> ⚠️ В production-сборке **не будет** `console.warn` от fallback на моки (React DevTools не активен), но **логика** работает так же.

---

## 🔌 API

**Документация**: [https://cinemaguide.skillbox.cc/docs/](https://cinemaguide.skillbox.cc/docs/)

### Эндпоинты

| Метод    | URL                    | Описание                                                              |
| -------- | ---------------------- | --------------------------------------------------------------------- |
| `POST`   | `/auth/login`          | Вход (form-urlencoded: `email`, `password`)                           |
| `GET`    | `/auth/logout`         | Выход (очистка сессии)                                                |
| `POST`   | `/user`                | Регистрация (form-urlencoded: `email`, `password`, `name`, `surname`) |
| `GET`    | `/profile`             | Профиль текущего пользователя                                         |
| `GET`    | `/favorites`           | Избранные фильмы                                                      |
| `POST`   | `/favorites`           | Добавить в избранное (form-urlencoded: `id`)                          |
| `DELETE` | `/favorites/{movieId}` | Удалить из избранного                                                 |
| `GET`    | `/movie`               | Фильмы (`count`, `page`, `genre`, `title`)                            |
| `GET`    | `/movie/top10`         | Топ-10                                                                |
| `GET`    | `/movie/genres`        | Жанры (массив строк)                                                  |
| `GET`    | `/movie/{movieId}`     | Фильм по id                                                           |
| `GET`    | `/movie/random`        | Случайный фильм                                                       |

### Особенности

- **Cookie-сессия** — `withCredentials: true` в axios.
- **P1001** — API возвращает `200` с `{ code: 'P1001' }` при падении БД.
- **`POST /user`** — возвращает `SuccessfulResult` (не `User`), поэтому `loginUser` **не** использует `register` для авторизации (после регистрации пользователь не авторизован).
- **`POST /favorites`** — ожидает **`form-urlencoded`** с полем **`id`** (не JSON).
- **`GET /movie/genres`** — **20 жанров** (латиница).

---

## 🎨 Особенности реализации

### Адаптивность

- **Desktop**: 1440px+, `max-width: 1280px`, `padding: 0 80px`.
- **Mobile**: 375px, `padding: 0 20px`.
- **Брейкпоинты**: `870px` (шапка), `768px` (контент), `480px` (сетки).

### Тёмная тема

- **CSS-переменные** в `index.scss`:
  - `--bg-gradient` — градиентный фон.
  - `--bg-card` — карточки/инпуты.
  - `--accent` — синий акцент (`#67a5eb`).
  - `--accent-focus` — фиолетовый фокус (`#dc5dfc`).
  - `--text-primary` / `--text-secondary`.

### Скелетоны

- **`Skeleton`** — универсальный «прямоугольник с shimmer».
- **Искусственная задержка** — 600–700 мс (`delay` + `setTimeout`).
- **Где**: `RandomMovie`, `TopMovies`, `MoviePage`, `GenrePage`, `AccountPage`, `GenresPage`, `SearchDropdown`, `SearchOverlay`.

### Модалки

- **`Modal`** — с пропсом `variant`:
  - `auth` — радиус `24px`.
  - `trailer` — радиус `0`, backdrop `rgba(10, 11, 11, 0.9)`.
  - `search` — радиус `8px`.
- **`AuthModal`** — 3 режима: `login`, `register`, `success`.
- **`TrailerModal`** — YouTube IFrame API + свои кнопки Play/Pause.
- **`SearchOverlay`** — mobile-поиск (overlay поверх шапки).

### Поиск

- **Desktop**: инпут в шапке + `SearchDropdown` (5 результатов по высоте, скролл).
- **Mobile**: иконка → `SearchOverlay` (overlay-инпут + горизонтальный список).
- **Серверный поиск** — `?title=`.
- **Debounce** — 600 мс.
- **Пустой ответ API** (`[]`) —\*\* **не ошибка**: интерфейс показывает «Ничего не найдено» (fallback на моки **не** срабатывает).
- **Кнопка очистки** — `search-delete.svg` (desktop), `search-close.svg` (mobile).

### Трейлер

- **YouTube IFrame API** — `new YT.Player(...)`.
- **Свои кнопки** — Play/Pause по центру, `play.svg` / `pause.svg`.
- **Скрытие YouTube-кнопок** — `pointer-events: none` на `.player` (iframe).
- **Название фильма** — внизу, показывается при паузе или hover.
- **Спиннер** — 600 мс + до готовности (`loader.svg`).

### Тосты

- **10 типов**:
  - Ошибки API (неверный пароль, 500, сеть).
  - Успех (добавлено/удалено из избранного, регистрация/вход в аккаунт).
  - Сессия истекла.
- **Авто-скрытие** — 3 секунды.
- **Стопка** — правый нижний угол.

### Авторизация

- **Cookie-сессия** — `withCredentials: true`.
- **`fetchProfile`** — при монтировании `App`.
- **`login`** — `POST /auth/login`; при `400`/`401` ошибка **пробрасывается**, форма остаётся открытой.
- **`logout`** — `GET /auth/logout`; выход завершается **только** при успешном ответе сервера. При `503`/`ERR_NETWORK`/`P1001` — тост «Не удалось выйти из аккаунта. Попробуйте ещё раз», пользователь остаётся авторизован.
- **`logoutUser`** — `GET /auth/logout` + очистка Redux + `clearMockFavorites` (только при успехе).
- **`forceLogout`** — при 401 (сессия истекла) — обработчик в `axiosInstance`.
- **Мок-режим** — `mockUser` в `localStorage` (только при `REACT_APP_FORCE_MOCKS=true` или `P1001`/`ERR_NETWORK`/`5xx`).

### Мок-режим

- **`isPrismaErrorInResponse`** — проверка `data.code === 'P1001'`.
- **`shouldFallback`** — `ERR_NETWORK`, `P1001`, `5xx`.
- **`loadMockMovies`** / **`loadMockTop10`** — загрузка JSON.
- **`localStorage`** — `mockUser`, `mockFavorites`, `sessionExpired`.
- **Включение** — `REACT_APP_FORCE_MOCKS=true` (все запросы → `ERR_NETWORK` → fallback на моки).

---

## 📝 Лицензия

Учебный проект. Все права на API принадлежат Skillbox / VK.

---

## 👤 Автор

**Студент Skillbox Николай Галеев** — курс «Профессия Фулстэк-разработчик на JavaScript 3.0», модуль React.

- **GitLab**: [\[ссылка на репозиторий\]](https://gitlab.skillbox.ru/nikolai_galeev/react_project.git)
- **Дата сдачи**: 2026

---

## 🙏 Благодарности

- **Skillbox** — за API и макет.
- **VK Маруся** — за вдохновение.
- **React-сообщество** — за документацию и примеры.
