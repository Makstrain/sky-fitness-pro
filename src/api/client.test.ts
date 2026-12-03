import { api } from './client';

jest.mock('./env', () => ({ API_URL: 'https://api.test/api/fitness' }));

const mockFetch = jest.fn();
globalThis.fetch = mockFetch as unknown as typeof fetch;

const okJson = (body: unknown, status = 200) =>
    Promise.resolve({
        ok: true,
        status,
        json: () => Promise.resolve(body),
    } as Response);

const errJson = (body: unknown, status = 400) =>
    Promise.resolve({
        ok: false,
        status,
        json: () => Promise.resolve(body),
    } as Response);

describe('api client', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        localStorage.clear();
    });

    describe('GET', () => {
        it('делает GET-запрос с правильным URL и без body', async () => {
            mockFetch.mockReturnValueOnce(okJson({ data: 'ok' }));

            const result = await api.get<{ data: string }>('/courses');

            expect(mockFetch).toHaveBeenCalledTimes(1);
            const [url, options] = mockFetch.mock.calls[0];
            expect(url).toBe('https://api.test/api/fitness/courses');
            expect(options.method).toBe('GET');
            expect(options.body).toBeUndefined();
            expect(result).toEqual({ data: 'ok' });
        });

        it('добавляет params в URL', async () => {
            mockFetch.mockReturnValueOnce(okJson({}));

            await api.get('/users/me/progress', {
                params: { courseId: 'c1', workoutId: 'w1' },
            });

            const [url] = mockFetch.mock.calls[0];
            expect(url).toContain('courseId=c1');
            expect(url).toContain('workoutId=w1');
        });
    });

    describe('POST/PATCH/DELETE', () => {
        it('POST сериализует body', async () => {
            mockFetch.mockReturnValueOnce(okJson({ message: 'ok' }, 201));

            await api.post('/auth/login', { email: 'test@test.com', password: 'pass' });

            const [, options] = mockFetch.mock.calls[0];
            expect(options.method).toBe('POST');
            expect(options.body).toBe(JSON.stringify({ email: 'test@test.com', password: 'pass' }));
        });

        it('PATCH сериализует body', async () => {
            mockFetch.mockReturnValueOnce(okJson({ message: 'ok' }));

            await api.patch('/courses/c1/workouts/w1', { progressData: [10, 20] });

            const [, options] = mockFetch.mock.calls[0];
            expect(options.method).toBe('PATCH');
            expect(options.body).toBe(JSON.stringify({ progressData: [10, 20] }));
        });

        it('DELETE без body', async () => {
            mockFetch.mockReturnValueOnce(okJson({ message: 'ok' }));

            await api.delete('/users/me/courses/c1');

            const [, options] = mockFetch.mock.calls[0];
            expect(options.method).toBe('DELETE');
            expect(options.body).toBeUndefined();
        });
    });

    describe('авторизация', () => {
        it('добавляет Authorization, если есть token', async () => {
            localStorage.setItem('token', 'my-token');
            mockFetch.mockReturnValueOnce(okJson({}));

            await api.get('/courses');

            const [, options] = mockFetch.mock.calls[0];
            expect(options.headers.Authorization).toBe('Bearer my-token');
        });

        it('не добавляет Authorization без token', async () => {
            mockFetch.mockReturnValueOnce(okJson({}));

            await api.get('/courses');

            const [, options] = mockFetch.mock.calls[0];
            expect(options.headers.Authorization).toBeUndefined();
        });
    });

    describe('ошибки', () => {
        afterEach(() => {
            jest.useRealTimers();
        });

        it('бросает ошибку с message от сервера (400)', async () => {
            mockFetch.mockReturnValueOnce(errJson({ message: 'Неверный пароль' }, 400));

            await expect(api.post('/auth/login', {})).rejects.toEqual({
                message: 'Неверный пароль',
                status: 400,
            });
        });

        it('бросает ошибку без message (стандартный текст)', async () => {
            mockFetch.mockReturnValueOnce(errJson({}, 500));

            await expect(api.get('/courses')).rejects.toEqual({
                message: 'Ошибка 500',
                status: 500,
            });
        });

        it('401 — чистит token и user и бросает 401', async () => {
            localStorage.setItem('token', 'expired');
            localStorage.setItem('user', '{"email":"x"}');
            mockFetch.mockReturnValueOnce(errJson({ message: 'Unauthorized' }, 401));

            await expect(api.get('/courses')).rejects.toEqual({
                message: 'Сессия истекла. Войдите заново.',
                status: 401,
            });

            expect(localStorage.getItem('token')).toBeNull();
            expect(localStorage.getItem('user')).toBeNull();
        });

        it('таймаут — бросает ошибку про время ожидания', async () => {
            jest.useFakeTimers();

            mockFetch.mockImplementationOnce(
                (_url: string, options: RequestInit) =>
                    new Promise((_resolve, reject) => {
                        options.signal?.addEventListener('abort', () => {
                            const err = new Error('Aborted');
                            err.name = 'AbortError';
                            reject(err);
                        });
                    }),
            );

            const promise = api.get('/slow');
            jest.advanceTimersByTime(15000);

            await expect(promise).rejects.toEqual({
                message: 'Превышено время ожидания запроса',
            });
        });
    });

    describe('204 No Content', () => {
        it('возвращает undefined при 204', async () => {
            mockFetch.mockReturnValueOnce(
                Promise.resolve({
                    ok: true,
                    status: 204,
                    json: () => Promise.reject(new Error('no body')),
                } as unknown as Response),
            );

            const result = await api.delete('/users/me/courses/c1');
            expect(result).toBeUndefined();
        });
    });
});
/*
Что проверяет
GET — правильный URL, без body, params в URL.

POST/PATCH/DELETE — метод, сериализация body, DELETE без body.

Авторизация — Authorization: Bearer <token> при наличии токена, отсутствие без него.

Ошибки:

400 с { message } → бросает { message, status };

500 без message → «Ошибка 500»;

401 → чистит localStorage (token, user) и бросает со status: 401;

таймаут (15 сек) → «Превышено время ожидания запроса».

204 No Content → undefined.
*/