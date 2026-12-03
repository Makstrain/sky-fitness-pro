import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { Profile } from './Profile';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../api/client';
import { getCourseProgress } from '../../api/progress';
import { getCourseWorkouts } from '../../api/courses';
import { removeCourseFromUser } from '../../api/users';

// Мокаем зависимости
jest.mock('../../context/AuthContext', () => ({
    useAuth: jest.fn(),
}));

jest.mock('../../api/client', () => ({
    api: { get: jest.fn() },
}));

jest.mock('../../api/progress', () => ({
    getCourseProgress: jest.fn(),
}));

jest.mock('../../api/courses', () => ({
    getCourseWorkouts: jest.fn(),
}));

jest.mock('../../api/users', () => ({
    removeCourseFromUser: jest.fn(),
}));

// Мокаем тяжёлые дочерние компоненты, чтобы не тянуть их логику
jest.mock('../../components/ui/WorkoutModal/WorkoutModal', () => ({
    WorkoutModal: ({ isOpen, workouts }: any) =>
        isOpen ? (
            <div data-testid="workout-modal">
                {workouts.map((w: any) => (
                    <span key={w.id}>{w.title}</span>
                ))}
            </div>
        ) : null,
}));

jest.mock('../../components/layout/Header/Header', () => ({
    Header: () => <header data-testid="header" />,
}));

const mockedUseAuth = useAuth as jest.Mock;
const mockedApiGet = api.get as jest.Mock;
const mockedGetCourseProgress = getCourseProgress as jest.Mock;
const mockedGetCourseWorkouts = getCourseWorkouts as jest.Mock;
const mockedRemoveCourse = removeCourseFromUser as jest.Mock;

const mockCourses = [
    { _id: 'c1', nameRU: 'Йога', nameEN: 'Yoga', order: 1, durationInDays: 20, difficulty: 'начальный', dailyDurationInMinutes: { from: 10, to: 30 } },
    { _id: 'c2', nameRU: 'Стретчинг', nameEN: 'Stretching', order: 2, durationInDays: 40, difficulty: 'начальный', dailyDurationInMinutes: { from: 30, to: 45 } },
];

const setupAuth = (overrides = {}) => {
    const defaults = {
        user: { id: '', login: 'test@test.com', email: 'test@test.com', selectedCourses: ['c1'] },
        isAuthenticated: true,
        logout: jest.fn(),
        refreshUser: jest.fn().mockResolvedValue(undefined),
    };
    mockedUseAuth.mockReturnValue({ ...defaults, ...overrides });
    return { ...defaults, ...overrides };
};

const renderProfile = () =>
    render(
        <MemoryRouter>
            <Profile />
        </MemoryRouter>,
    );

describe('Profile', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        mockedApiGet.mockResolvedValue(mockCourses);
        mockedGetCourseProgress.mockResolvedValue(null);
        mockedGetCourseWorkouts.mockResolvedValue([]);
    });

    describe('авторизация', () => {
        it('редиректит, если не авторизован', () => {
            setupAuth({ isAuthenticated: false, user: null });
            renderProfile();
            // Navigate → рендерит пустоту (или редирект)
            expect(screen.queryByText('Профиль')).not.toBeInTheDocument();
        });

        it('рендерит профиль, если авторизован', () => {
            setupAuth();
            renderProfile();
            expect(screen.getByText('Профиль')).toBeInTheDocument();
        });
    });

    describe('карточка пользователя', () => {
        it('показывает email', () => {
            setupAuth();
            renderProfile();
            expect(screen.getByText('test@test.com')).toBeInTheDocument();
        });

        it('вызывает logout при клике на «Выйти»', async () => {
            const logout = jest.fn();
            setupAuth({ logout });
            const user = userEvent.setup();
            renderProfile();

            await user.click(screen.getByRole('button', { name: 'Выйти' }));
            expect(logout).toHaveBeenCalled();
        });
    });

    describe('мои курсы', () => {
        it('рендерит только выбранные курсы', async () => {
            setupAuth({
                user: { id: '', login: 'x', email: 'x', selectedCourses: ['c1'] },
            });
            renderProfile();

            await waitFor(() => {
                expect(screen.getByText('Йога')).toBeInTheDocument();
            });
            expect(screen.queryByText('Стретчинг')).not.toBeInTheDocument();
        });

        it('показывает заглушку, если нет курсов', async () => {
            setupAuth({
                user: { id: '', login: 'x', email: 'x', selectedCourses: [] },
            });
            renderProfile();

            await waitFor(() => {
                expect(
                    screen.getByText('У вас пока нет добавленных курсов'),
                ).toBeInTheDocument();
            });
        });

        it('показывает ошибку, если /courses упал', async () => {
            setupAuth();
            mockedApiGet.mockRejectedValueOnce({ message: 'Ошибка сервера' });

            renderProfile();

            await waitFor(() => {
                expect(screen.getByText('Ошибка сервера')).toBeInTheDocument();
            });
        });
    });

    describe('прогресс курса', () => {
        it('0% → кнопка «Начать тренировки»', async () => {
            setupAuth();
            mockedGetCourseProgress.mockResolvedValueOnce(null); // нет прогресса
            renderProfile();

            await waitFor(() => {
                expect(screen.getByText('Прогресс: 0%')).toBeInTheDocument();
                expect(screen.getByRole('button', { name: 'Начать тренировки' })).toBeInTheDocument();
            });
        });

        it('100% → кнопка «Начать заново»', async () => {
            setupAuth();
            mockedGetCourseProgress.mockResolvedValueOnce({
                courseId: 'c1',
                courseCompleted: true,
                workoutsProgress: [],
            });
            renderProfile();

            await waitFor(() => {
                expect(screen.getByText('Прогресс: 100%')).toBeInTheDocument();
                expect(screen.getByRole('button', { name: 'Начать заново' })).toBeInTheDocument();
            });
        });

        it('промежуточный прогресс → «Продолжить»', async () => {
            setupAuth();
            mockedGetCourseProgress.mockResolvedValueOnce({
                courseId: 'c1',
                courseCompleted: false,
                workoutsProgress: [
                    { workoutId: 'w1', workoutCompleted: true, progressData: [10] },
                    { workoutId: 'w2', workoutCompleted: false, progressData: [0] },
                ],
            });
            mockedGetCourseWorkouts.mockResolvedValueOnce([
                { _id: 'w1', name: 'w1', video: '', exercises: [{ _id: 'e1', name: 'e1', quantity: 10 }] },
                { _id: 'w2', name: 'w2', video: '', exercises: [{ _id: 'e2', name: 'e2', quantity: 10 }] },
            ]);
            renderProfile();

            await waitFor(() => {
                // 10 из 20 = 50%
                expect(screen.getByText('Прогресс: 50%')).toBeInTheDocument();
                expect(screen.getByRole('button', { name: 'Продолжить' })).toBeInTheDocument();
            });
        });
    });

    describe('удаление курса', () => {
        it('вызывает removeCourseFromUser и refreshUser', async () => {
            const refreshUser = jest.fn().mockResolvedValue(undefined);
            setupAuth({ refreshUser });
            mockedRemoveCourse.mockResolvedValueOnce({ message: 'ok' });

            const user = userEvent.setup();
            renderProfile();

            await waitFor(() => {
                expect(screen.getByRole('button', { name: 'Удалить курс' })).toBeInTheDocument();
            });

            await user.click(screen.getByRole('button', { name: 'Удалить курс' }));

            await waitFor(() => {
                expect(mockedRemoveCourse).toHaveBeenCalledWith('c1');
                expect(refreshUser).toHaveBeenCalled();
            });
        });

        it('показывает ошибку, если удаление упало', async () => {
            setupAuth();
            mockedRemoveCourse.mockRejectedValueOnce({ message: 'Не удалось удалить курс' });

            const user = userEvent.setup();
            renderProfile();

            await waitFor(() => {
                expect(screen.getByRole('button', { name: 'Удалить курс' })).toBeInTheDocument();
            });

            await user.click(screen.getByRole('button', { name: 'Удалить курс' }));

            await waitFor(() => {
                expect(screen.getByText('Не удалось удалить курс')).toBeInTheDocument();
            });
        });
    });

    describe('модалка тренировок', () => {
        it('открывает модалку и загружает тренировки', async () => {
            setupAuth();
            mockedGetCourseProgress.mockResolvedValueOnce(null);
            mockedGetCourseWorkouts.mockResolvedValueOnce([
                { _id: 'w1', name: 'Утренняя практика / Йога / 1 день', video: '', exercises: [] },
            ]);

            const user = userEvent.setup();
            renderProfile();

            await waitFor(() => {
                expect(screen.getByRole('button', { name: 'Начать тренировки' })).toBeInTheDocument();
            });

            await user.click(screen.getByRole('button', { name: 'Начать тренировки' }));

            await waitFor(() => {
                expect(mockedGetCourseWorkouts).toHaveBeenCalledWith('c1');
                expect(screen.getByTestId('workout-modal')).toBeInTheDocument();
                expect(screen.getByText('Утренняя практика')).toBeInTheDocument();
            });
        });
    });
});

/*
Что проверяет
Авторизация — редирект, если не авторизован; рендер, если авторизован.

Карточка пользователя — email, «Выйти» → logout.

Мои курсы — только selectedCourses; заглушка, если пусто; ошибка, если /courses упал.

Прогресс — 0% → «Начать тренировки», 100% → «Начать заново», 50% → «Продолжить».

Удаление — removeCourseFromUser + refreshUser; ошибка → текст.

Модалка тренировок — клик по кнопке → getCourseWorkouts + рендер модалки (замокана).
*/