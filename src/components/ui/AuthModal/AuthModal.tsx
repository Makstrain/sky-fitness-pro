import { useEffect, useState } from 'react';
import styles from './AuthModal.module.css';
import logoImg from '../../../assets/images/icons/logo.png';
import { useAuth } from '../../../context/AuthContext';

function getErrorMessage(err: unknown, fallback: string): string {
    if (typeof err === 'object' && err !== null && 'message' in err) {
        const message = (err as { message?: unknown }).message;
        if (typeof message === 'string') return message;
    }
    return fallback;
}

interface AuthModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export function AuthModal({ isOpen, onClose }: AuthModalProps) {
    const { login, register, isLoading } = useAuth();
    const [mode, setMode] = useState<'login' | 'register'>('login');
    const [formData, setFormData] = useState({
        email: '',
        password: '',
        confirmPassword: '',
    });
    const [error, setError] = useState<string | null>(null);
    const [errorField, setErrorField] = useState<'email' | 'password' | null>(null);

    useEffect(() => {
        if (!isOpen) {
            setFormData({ email: '', password: '', confirmPassword: '' });
            setError(null);
            setErrorField(null);
            setMode('login');
        }
    }, [isOpen]);

    useEffect(() => {
        if (!isOpen) return;
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        };
        document.addEventListener('keydown', handleKeyDown);
        document.body.style.overflow = 'hidden';
        return () => {
            document.removeEventListener('keydown', handleKeyDown);
            document.body.style.overflow = '';
        };
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
        if (error) {
            setError(null);
            setErrorField(null);
        }
    };

    const validate = (): { message: string; field: 'email' | 'password' } | null => {
        if (!formData.email.trim()) {
            return { message: 'Введите email', field: 'email' };
        }
        if (!formData.password.trim()) {
            return { message: 'Введите пароль', field: 'password' };
        }

        if (mode === 'register') {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(formData.email)) {
                return { message: 'Введите корректный Email', field: 'email' };
            }
            if (formData.password.length < 6) {
                return { message: 'Пароль должен содержать не менее 6 символов', field: 'password' };
            }
            const specialChars = formData.password.match(/[^A-Za-z0-9]/g);
            if (!specialChars || specialChars.length < 2) {
                return { message: 'Пароль должен содержать не менее 2 спецсимволов', field: 'password' };
            }
            if (!/[A-Z]/.test(formData.password)) {
                return { message: 'Пароль должен содержать как минимум одну заглавную букву', field: 'password' };
            }
            if (formData.password !== formData.confirmPassword) {
                return { message: 'Пароли не совпадают', field: 'password' };
            }
        }
        return null;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setErrorField(null);

        const validationError = validate();
        if (validationError) {
            setError(validationError.message);
            setErrorField(validationError.field);
            return;
        }

        try {
            if (mode === 'login') {
                await login({ email: formData.email, password: formData.password });
            } else {
                await register({ email: formData.email, password: formData.password });
            }
            onClose();
        } catch (err: unknown) {
            const message = getErrorMessage(err, 'Ошибка авторизации');
            setError(message);
            if (message.toLowerCase().includes('почта') || message.toLowerCase().includes('email')) {
                setErrorField('email');
            } else if (message.toLowerCase().includes('пароль')) {
                setErrorField('password');
            } else {
                setErrorField(null);
            }
        }
    };

    const toggleMode = () => {
        setMode((prev) => (prev === 'login' ? 'register' : 'login'));
        setError(null);
        setErrorField(null);
        setFormData({ email: '', password: '', confirmPassword: '' });
    };

    return (
        <div className={styles.overlay} onClick={onClose}>
            <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
                <div className={styles.header}>
                    <img src={logoImg} alt="SkyFitnessPro" className={styles.logo} />
                </div>

                <form className={styles.form} onSubmit={handleSubmit}>
                    <div className={styles.inputs}>
                        <input
                            type="email"
                            name="email"
                            placeholder="Эл. почта"
                            className={`${styles.input} ${errorField === 'email' ? styles.inputError : ''}`}
                            value={formData.email}
                            onChange={handleChange}
                            disabled={isLoading}
                        />
                        <input
                            type="password"
                            name="password"
                            placeholder="Пароль"
                            className={`${styles.input} ${errorField === 'password' ? styles.inputError : ''}`}
                            value={formData.password}
                            onChange={handleChange}
                            disabled={isLoading}
                        />
                        {mode === 'register' && (
                            <input
                                type="password"
                                name="confirmPassword"
                                placeholder="Повторите пароль"
                                className={`${styles.input} ${errorField === 'password' ? styles.inputError : ''}`}
                                value={formData.confirmPassword}
                                onChange={handleChange}
                                disabled={isLoading}
                            />
                        )}
                    </div>

                    {error && <div className={styles.error}>{error}</div>}

                    <div className={styles.buttons}>
                        <button
                            type="submit"
                            className={styles.primaryButton}
                            disabled={isLoading}
                            aria-label={mode === 'login' ? 'Войти' : 'Зарегистрироваться'}
                        >
                            {isLoading ? 'Загрузка...' : (mode === 'login' ? 'Войти' : 'Зарегистрироваться')}
                        </button>

                        <button
                            type="button"
                            className={styles.secondaryButton}
                            onClick={toggleMode}
                            disabled={isLoading}
                            aria-label={mode === 'login' ? 'Переключиться на регистрацию' : 'Переключиться на вход'}
                        >
                            {mode === 'login' ? 'Зарегистрироваться' : 'Войти'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}