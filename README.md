# SkyFitnessPro

Онлайн-платформа для фитнес-тренировок: каталог курсов, страницы курсов, личный кабинет с прогрессом, тренировки с упражнениями и сохранением прогресса.

Дипломный проект курса веб-разработки Sky.pro.

## 🚀 Стек

- **React 19** + **TypeScript**
- **Vite** (сборка)
- **React Router DOM v7** (роутинг)
- **CSS Modules** (стили)
- **ESLint + Prettier** (flat config)
- **Jest + React Testing Library** (тесты)

## 📦 Установка и запуск

```bash
# Установка зависимостей
npm install

# Запуск dev-сервера (http://localhost:5173)
npm run dev

# Сборка production
npm run build

# Предпросмотр production-сборки
npm run preview

# Линтинг
npm run lint

# Форматирование
npm run format

# Тесты
npm test
Переменные окружения
Создай файл .env в корне:

env
VITE_API_URL=https://wedev-api.sky.pro/api/fitness
После изменения .env перезапусти dev-сервер.

🗂️ Структура проекта
text
src/
├── api/                    # Работа с API
│   ├── client.ts           # fetch-обёртка (get/post/put/patch/delete)
│   ├── types.ts            # Типы API
│   ├── users.ts            # /users/me, добавление/удаление курсов
│   ├── courses.ts          # /courses/:id/workouts
│   ├── workouts.ts         # /workouts/:id
│   └── progress.ts         # прогресс по тренировке/курсу
├── assets/
│   ├── fonts/              # StratosSkyeng.woff2
│   ├── images/
│   │   ├── courses/        # картинки курсов
│   │   └── icons/          # иконки
│   └── styles/
│       └── global.css      # сброс, переменные, @font-face
├── components/
│   ├── layout/
│   │   └── Header/         # шапка + UserMenu + AuthModal
│   ├── ui/
│   │   ├── Button/         # кнопка (primary/secondary)
│   │   ├── CourseCard/     # карточка курса (главная)
│   │   ├── ProfileCourseCard/ # карточка курса (профиль)
│   │   ├── AuthModal/      # модалка входа/регистрации
│   │   ├── UserMenu/       # выпадающее меню пользователя
│   │   ├── WorkoutModal/   # модалка выбора тренировки
│   │   ├── ProgressModal/  # модалка заполнения прогресса
│   │   ├── SuccessModal/   # модалка успеха
│   │   ├── FitSection/     # «Подойдет для вас»
│   │   ├── Directions/     # «Направления»
│   │   ├── CtaSection/     # CTA-блок
│   │   └── CtaImages/      # бегун + векторы
│   └── ScrollToTop.tsx     # сброс скролла при смене роута
├── context/
│   └── AuthContext.tsx     # авторизация + профиль
├── pages/
│   ├── Courses/            # главная
│   ├── CourseDetail/       # страница курса
│   ├── Profile/            # профиль
│   └── Workout/            # страница тренировки
├── utils/
│   └── courseData.ts       # визуалы курсов по nameEN
├── App.tsx                 # роутинг
└── main.tsx                # точка входа + AuthProvider
🧭 Маршруты
Путь	Страница	Описание
/	Courses	Главная: hero + каталог курсов
/course/:id	CourseDetail	Детали курса, кнопка «Добавить курс»
/profile	Profile	Профиль, «Мои курсы», прогресс
/course/:courseId/workout/:workoutId	Workout	Тренировка, упражнения, прогресс
🔌 API
Базовый URL: https://wedev-api.sky.pro/api/fitness
Авторизация: Authorization: Bearer <token> (JWT, 7 дней)

Основные эндпоинты
POST /auth/register — регистрация

POST /auth/login — вход (возвращает { token })

GET /users/me — профиль ({ user: { email, selectedCourses, ... } })

GET /courses — все курсы

GET /courses/:id — курс по id

GET /courses/:courseId/workouts — тренировки курса

GET /workouts/:workoutId — тренировка

GET /users/me/progress?courseId=&workoutId= — прогресс по тренировке

GET /users/me/progress?courseId= — прогресс по курсу

PATCH /courses/:courseId/workouts/:workoutId — сохранить прогресс ({ progressData: number[] })

POST /users/me/courses — добавить курс ({ courseId })

DELETE /users/me/courses/:courseId — удалить курс

⚠️ Бэкенд ожидает Content-Type: text/plain (body — JSON-строка). В client.ts не ставим application/json.
⚠️ POST/DELETE /users/me/courses иногда возвращает 500 — известный баг бэкенда (сообщено в поддержку).

✅ Реализовано
☑ Главная: hero + каталог курсов из API (сортировка по order)
☑ Страница курса: заголовок, цвет/картинка по nameEN, fitting, directions
☑ Кнопка «Добавить курс»: зависит от авторизации (Войдите / Добавить / Добавлен)
☑ Модалка авторизации (вход/регистрация) с валидацией и ошибками
☑ Хедер: логин + UserMenu (popover), «Мой профиль», «Выйти»
☑ Профиль: email, «Выйти», «Мои курсы» из selectedCourses
☑ Прогресс курса: по упражнениям (progressData / quantity)
☑ Удаление курса (кнопка «минус»)
☑ Модалка выбора тренировки (список, галочки выполненных, скролл)
☑ Страница тренировки: заголовок, заглушка видео, упражнения, прогресс-бары
☑ Модалка заполнения прогресса + сохранение (PATCH)
☑ Модалка успеха «Ваш прогресс засчитан!»
☑ Обработка 401 (авто-логаут), таймаут запросов
☑ Адаптив: десктоп / планшет / мобилка
☑ Тесты (Jest + RTL): AuthModal, WorkoutModal, AuthContext, ProfileCourseCard, courseData
⏳ В планах
□ YouTube iframe (сейчас — заглушка «Здесь должно быть видео»)
□ Обновление прогресса в профиле без F5 при возврате с тренировки (useLocation)
□ resetWorkoutProgress в UI (сброс прогресса тренировки)
□ Деплой на Cloudflare Pages (fallback /* → /index.html)
□ Улучшение доступности (a11y)
□ Покрытие тестами Profile, client
🧪 Тесты
bash
npm test
Покрыто:

AuthModal — 17 тестов (рендер, режимы, валидация, успех, ошибки, закрытие)

WorkoutModal — 11 тестов (рендер, автовыбор, выбор, «Начать», закрытие)

AuthContext — 7 тестов (старт, login, register, logout, refreshUser)

ProfileCourseCard — 9 тестов (рендер, прогресс, кнопки, isRemoving, imageClass)

courseData — 4 теста (визуалы, фолбэк)

client.ts - 12 тестов (методы API, ошибки сервера)

Profile.ts - 26 тестов (Авторизация, Карточка, Мои курсы, Удаление, модалка)

🎨 Стили
CSS-переменные в global.css (--color-accent, --font-main, --font-accent и т.д.)

Шрифты: Roboto (основной), StratosSkyeng (акцентный, заголовки модалок)

Адаптив: ≤768px (мобилка), 769–1024px (планшет), десктоп — базовые стили

📸 Скриншоты
Добавить скриншоты главной, курса, профиля, модалок.

👤 Автор
Максим Иваниченко — дипломный проект Sky.pro, 2026.