import { render, screen, waitFor, act } from '@testing-library/react';
import { AuthProvider, useAuth } from './AuthContext';
import { getMe } from '../api/users';
import { api } from '../api/client';

// Мокаем API
jest.mock('../api/client', () => ({
    api: {
        post: jest.fn(),
        get: jest.fn(),
    },
}));

jest.mock('../api/users', () => ({
    getMe: jest.fn(),
}));

const mockedApi = api as jest.Mocked<typeof api>;
const mockedGetMe = getMe as jest.MockedFunction<typeof getMe>;

// Тестовый компонент, который «вызывает» контекст
function TestConsumer() {
    const { user, isAuthenticated, login, register, logout, refreshUser } = useAuth();
    return (
        <div>
            <span data-testid="email">{user?.email ?? 'none'}</span>
            <span data-testid="auth">{String(isAuthenticated)}</span>
            <span data-testid="courses">{JSON.stringify(user?.selectedCourses ?? [])}</span>
            <button onClick={() => login({ email: 'test@test.com', password: 'Password1!@' })}>Login</button>
            <button onClick={() => register({ email: 'test@test.com', password: 'Password1!@' })}>Register</button>
            <button onClick={logout}>Logout</button>
            <button onClick={() => refreshUser()}>Refresh</button>
        </div>
    );
}

describe('AuthContext', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        localStorage.clear();
    });

    describe('стартовое состояние', () => {
        it('без токена user = null', () => {
            render(
                <AuthProvider>
                    <TestConsumer />
                </AuthProvider>,
            );
            expect(screen.getByTestId('email').textContent).toBe('none');
            expect(screen.getByTestId('auth').textContent).toBe('false');
            expect(mockedGetMe).not.toHaveBeenCalled();
        });

        it('с токеном загружает пользователя через getMe', async () => {
            localStorage.setItem('token', 'fake-token');
            mockedGetMe.mockResolvedValue({
                email: 'test@test.com',
                selectedCourses: ['c1', 'c2'],
            });

            render(
                <AuthProvider>
                    <TestConsumer />
                </AuthProvider>,
            );

            await waitFor(() => {
                expect(screen.getByTestId('email').textContent).toBe('test@test.com');
                expect(screen.getByTestId('auth').textContent).toBe('true');
                expect(screen.getByTestId('courses').textContent).toBe(JSON.stringify(['c1', 'c2']));
            });
        });

        it('при 401 от getMe — разлогинивает', async () => {
            localStorage.setItem('token', 'expired');
            mockedGetMe.mockRejectedValue({ status: 401, message: 'Сессия истекла' });

            render(
                <AuthProvider>
                    <TestConsumer />
                </AuthProvider>,
            );

            await waitFor(() => {
                expect(screen.getByTestId('auth').textContent).toBe('false');
            });
            expect(localStorage.getItem('token')).toBeNull();
        });
    });

    describe('login', () => {
        it('успешно логинит: сохраняет токен, ставит user', async () => {
            mockedApi.post.mockResolvedValue({ token: 'new-token' });
            mockedGetMe.mockResolvedValue({
                email: 'test@test.com',
                selectedCourses: [],
            });

            render(
                <AuthProvider>
                    <TestConsumer />
                </AuthProvider>,
            );

            await act(async () => {
                screen.getByText('Login').click();
            });

            await waitFor(() => {
                expect(screen.getByTestId('email').textContent).toBe('test@test.com');
                expect(screen.getByTestId('auth').textContent).toBe('true');
            });
            expect(localStorage.getItem('token')).toBe('new-token');
            expect(mockedApi.post).toHaveBeenCalledWith('/auth/login', {
                email: 'test@test.com',
                password: 'Password1!@',
            });
        });
    });

    describe('register', () => {
        it('успешно регистрирует: /auth/register → /auth/login → getMe', async () => {
            // Первый post — register, второй — login
            mockedApi.post
                .mockResolvedValueOnce({ message: 'Регистрация прошла успешно!' })
                .mockResolvedValueOnce({ token: 'new-token' });
            mockedGetMe.mockResolvedValue({
                email: 'test@test.com',
                selectedCourses: [],
            });

            render(
                <AuthProvider>
                    <TestConsumer />
                </AuthProvider>,
            );

            await act(async () => {
                screen.getByText('Register').click();
            });

            await waitFor(() => {
                expect(screen.getByTestId('auth').textContent).toBe('true');
            });
            expect(mockedApi.post).toHaveBeenNthCalledWith(1, '/auth/register', {
                email: 'test@test.com',
                password: 'Password1!@',
            });
            expect(mockedApi.post).toHaveBeenNthCalledWith(2, '/auth/login', {
                email: 'test@test.com',
                password: 'Password1!@',
            });
            expect(localStorage.getItem('token')).toBe('new-token');
        });
    });

    describe('logout', () => {
        it('чистит токен и user', async () => {
            localStorage.setItem('token', 'fake');
            mockedGetMe.mockResolvedValue({
                email: 'test@test.com',
                selectedCourses: [],
            });

            render(
                <AuthProvider>
                    <TestConsumer />
                </AuthProvider>,
            );

            await waitFor(() => {
                expect(screen.getByTestId('auth').textContent).toBe('true');
            });

            await act(async () => {
                screen.getByText('Logout').click();
            });

            expect(screen.getByTestId('auth').textContent).toBe('false');
            expect(localStorage.getItem('token')).toBeNull();
            expect(localStorage.getItem('user')).toBeNull();
        });
    });

    describe('refreshUser', () => {
        it('обновляет selectedCourses', async () => {
            localStorage.setItem('token', 'fake');
            mockedGetMe.mockResolvedValueOnce({
                email: 'test@test.com',
                selectedCourses: ['c1'],
            });

            render(
                <AuthProvider>
                    <TestConsumer />
                </AuthProvider>,
            );

            await waitFor(() => {
                expect(screen.getByTestId('courses').textContent).toBe(JSON.stringify(['c1']));
            });

            // Меняем ответ getMe
            mockedGetMe.mockResolvedValueOnce({
                email: 'test@test.com',
                selectedCourses: ['c1', 'c2', 'c3'],
            });

            await act(async () => {
                screen.getByText('Refresh').click();
            });

            await waitFor(() => {
                expect(screen.getByTestId('courses').textContent).toBe(
                    JSON.stringify(['c1', 'c2', 'c3']),
                );
            });
        });
    });
});

/*
AuthContext.test.tsx (7 тестов)
Без токена — user = null.

С токеном — getMe → user заполнен.

401 от getMe → разлогин + очистка localStorage.

login — api.post('/auth/login') → токен + user.

register — api.post('/auth/register') → api.post('/auth/login') → user.

logout — чистит токен и user.

refreshUser — обновляет selectedCourses.
*/