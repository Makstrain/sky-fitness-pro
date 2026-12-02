import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { api } from '../api/client';
import { getMe } from '../api/users';
import type {
  AuthResponse,
  LoginPayload,
  RegisterPayload,
  User,
} from '../api/types';

interface AuthContextValue {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (payload: LoginPayload) => Promise<void>;
  register: (payload: RegisterPayload) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const TOKEN_KEY = 'token';
const USER_KEY = 'user';

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(() => {
    const stored = localStorage.getItem(USER_KEY);
    if (!stored) return null;
    try {
      return JSON.parse(stored) as User;
    } catch {
      return null;
    }
  });
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (user) {
      localStorage.setItem(USER_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(USER_KEY);
    }
  }, [user]);

  // Загрузка профиля с сервера (email + selectedCourses)
  const loadProfile = useCallback(async (email: string) => {
    const me = await getMe();
    setUser({
      id: '',
      login: me.email || email,
      email: me.email || email,
      selectedCourses: me.selectedCourses ?? [],
    });
  }, []);

  // При старте: если есть токен — подтянуть профиль
  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) return;
    loadProfile(user?.email ?? '').catch((err: any) => {
      // 401 — токен протух; 400/500 — оставляем пользователя, но покажем ошибку позже
      if (err?.status === 401) {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
        setUser(null);
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const login = useCallback(
    async (payload: LoginPayload) => {
      setIsLoading(true);
      try {
        const data = await api.post<AuthResponse>('/auth/login', payload);
        localStorage.setItem(TOKEN_KEY, data.token);
        await loadProfile(payload.email);
      } finally {
        setIsLoading(false);
      }
    },
    [loadProfile],
  );

  const register = useCallback(
    async (payload: RegisterPayload) => {
      setIsLoading(true);
      try {
        await api.post<{ message: string }>('/auth/register', payload);
        const loginData = await api.post<AuthResponse>('/auth/login', {
          email: payload.email,
          password: payload.password,
        });
        localStorage.setItem(TOKEN_KEY, loginData.token);
        await loadProfile(payload.email);
      } finally {
        setIsLoading(false);
      }
    },
    [loadProfile],
  );

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setUser(null);
  }, []);

  const refreshUser = useCallback(async () => {
    if (!user) return;
    await loadProfile(user.email ?? '');
  }, [user, loadProfile]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: user !== null,
      isLoading,
      login,
      register,
      logout,
      refreshUser,
    }),
    [user, isLoading, login, register, logout, refreshUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}