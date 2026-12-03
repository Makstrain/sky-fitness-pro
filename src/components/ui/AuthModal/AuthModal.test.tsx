import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AuthModal } from './AuthModal';
import { useAuth } from '../../../context/AuthContext';

jest.mock('../../../context/AuthContext', () => ({
  useAuth: jest.fn(),
}));

const mockedUseAuth = useAuth as jest.Mock;

const setupAuth = (overrides = {}) => {
  const defaults = {
    login: jest.fn().mockResolvedValue(undefined),
    register: jest.fn().mockResolvedValue(undefined),
    isLoading: false,
  };
  mockedUseAuth.mockReturnValue({ ...defaults, ...overrides });
  return { ...defaults, ...overrides };
};

describe('AuthModal', () => {
  const onClose = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    setupAuth();
  });

  describe('рендер', () => {
    it('не рендерится при isOpen=false', () => {
      render(<AuthModal isOpen={false} onClose={onClose} />);
      expect(screen.queryByPlaceholderText('Эл. почта')).not.toBeInTheDocument();
    });

    it('рендерится при isOpen=true (режим входа)', () => {
      render(<AuthModal isOpen={true} onClose={onClose} />);
      expect(screen.getByPlaceholderText('Эл. почта')).toBeInTheDocument();
      expect(screen.getByPlaceholderText('Пароль')).toBeInTheDocument();
      expect(screen.queryByPlaceholderText('Повторите пароль')).not.toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Войти' })).toBeInTheDocument();
    });
  });

  describe('переключение режимов', () => {
    it('переключается в режим регистрации', async () => {
      const user = userEvent.setup();
      render(<AuthModal isOpen={true} onClose={onClose} />);

      await user.click(
        screen.getByRole('button', { name: 'Переключиться на регистрацию' }),
      );

      expect(screen.getByPlaceholderText('Повторите пароль')).toBeInTheDocument();
      expect(
        screen.getByRole('button', { name: 'Зарегистрироваться' }),
      ).toBeInTheDocument();
    });

    it('переключается обратно в режим входа', async () => {
      const user = userEvent.setup();
      render(<AuthModal isOpen={true} onClose={onClose} />);

      await user.click(
        screen.getByRole('button', { name: 'Переключиться на регистрацию' }),
      );
      await user.click(
        screen.getByRole('button', { name: 'Переключиться на вход' }),
      );

      expect(screen.queryByPlaceholderText('Повторите пароль')).not.toBeInTheDocument();
    });

    it('сбрасывает поля при переключении режима', async () => {
      const user = userEvent.setup();
      render(<AuthModal isOpen={true} onClose={onClose} />);

      const emailInput = screen.getByPlaceholderText('Эл. почта') as HTMLInputElement;
      const passwordInput = screen.getByPlaceholderText('Пароль') as HTMLInputElement;

      await user.type(emailInput, 'test@test.com');
      await user.type(passwordInput, 'Password1!@');
      await user.click(
        screen.getByRole('button', { name: 'Переключиться на регистрацию' }),
      );

      expect((screen.getByPlaceholderText('Эл. почта') as HTMLInputElement).value).toBe('');
      expect((screen.getByPlaceholderText('Пароль') as HTMLInputElement).value).toBe('');
    });
  });

  describe('валидация', () => {
    it('показывает ошибку при пустом email', async () => {
      const user = userEvent.setup();
      const { container } = render(<AuthModal isOpen={true} onClose={onClose} />);

      fireEvent.submit(container.querySelector('form')!);

      expect(screen.getByText('Введите email')).toBeInTheDocument();
    });

    it('показывает ошибку при пустом пароле', async () => {
      const user = userEvent.setup();
      const { container } = render(<AuthModal isOpen={true} onClose={onClose} />);

      await user.type(screen.getByPlaceholderText('Эл. почта'), 'test@test.com');

      fireEvent.submit(container.querySelector('form')!);

      expect(screen.getByText('Введите пароль')).toBeInTheDocument();
    });

    it('показывает ошибку при некорректном email в регистрации', async () => {
      const user = userEvent.setup();
      const { container } = render(<AuthModal isOpen={true} onClose={onClose} />);

      await user.click(
        screen.getByRole('button', { name: 'Переключиться на регистрацию' }),
      );
      await user.type(screen.getByPlaceholderText('Эл. почта'), 'invalid-email');
      await user.type(screen.getByPlaceholderText('Пароль'), 'Password1!@');
      await user.type(screen.getByPlaceholderText('Повторите пароль'), 'Password1!@');

      fireEvent.submit(container.querySelector('form')!);

      expect(screen.getByText('Введите корректный Email')).toBeInTheDocument();
    });

    it('показывает ошибку при коротком пароле', async () => {
      const user = userEvent.setup();
      const { container } = render(<AuthModal isOpen={true} onClose={onClose} />);

      await user.click(
        screen.getByRole('button', { name: 'Переключиться на регистрацию' }),
      );
      await user.type(screen.getByPlaceholderText('Эл. почта'), 'test@test.com');
      await user.type(screen.getByPlaceholderText('Пароль'), '12');
      await user.type(screen.getByPlaceholderText('Повторите пароль'), '12');

      fireEvent.submit(container.querySelector('form')!);

      expect(
        screen.getByText('Пароль должен содержать не менее 6 символов'),
      ).toBeInTheDocument();
    });

    it('показывает ошибку при несовпадении паролей', async () => {
      const user = userEvent.setup();
      const { container } = render(<AuthModal isOpen={true} onClose={onClose} />);

      await user.click(
        screen.getByRole('button', { name: 'Переключиться на регистрацию' }),
      );
      await user.type(screen.getByPlaceholderText('Эл. почта'), 'test@test.com');
      await user.type(screen.getByPlaceholderText('Пароль'), 'Password1!@');
      await user.type(screen.getByPlaceholderText('Повторите пароль'), 'Password2!@');

      fireEvent.submit(container.querySelector('form')!);

      expect(screen.getByText('Пароли не совпадают')).toBeInTheDocument();
    });
  });

  describe('успешный вход', () => {
    it('вызывает login и onClose при успешном входе', async () => {
      const login = jest.fn().mockResolvedValue(undefined);
      setupAuth({ login });

      const user = userEvent.setup();
      const { container } = render(<AuthModal isOpen={true} onClose={onClose} />);

      await user.type(screen.getByPlaceholderText('Эл. почта'), 'test@test.com');
      await user.type(screen.getByPlaceholderText('Пароль'), 'Password1!@');

      fireEvent.submit(container.querySelector('form')!);

      await waitFor(() => {
        expect(login).toHaveBeenCalledWith({
          email: 'test@test.com',
          password: 'Password1!@',
        });
        expect(onClose).toHaveBeenCalled();
      });
    });

    it('вызывает register при успешной регистрации', async () => {
      const register = jest.fn().mockResolvedValue(undefined);
      setupAuth({ register });

      const user = userEvent.setup();
      const { container } = render(<AuthModal isOpen={true} onClose={onClose} />);

      await user.click(
        screen.getByRole('button', { name: 'Переключиться на регистрацию' }),
      );
      await user.type(screen.getByPlaceholderText('Эл. почта'), 'test@test.com');
      await user.type(screen.getByPlaceholderText('Пароль'), 'Password1!@');
      await user.type(screen.getByPlaceholderText('Повторите пароль'), 'Password1!@');

      fireEvent.submit(container.querySelector('form')!);

      await waitFor(() => {
        expect(register).toHaveBeenCalledWith({
          email: 'test@test.com',
          password: 'Password1!@',
        });
        expect(onClose).toHaveBeenCalled();
      });
    });
  });

  describe('ошибки сервера', () => {
    it('показывает ошибку от сервера (email)', async () => {
      const login = jest
        .fn()
        .mockRejectedValue({ message: 'Пользователь с таким email не найден' });
      setupAuth({ login });

      const user = userEvent.setup();
      const { container } = render(<AuthModal isOpen={true} onClose={onClose} />);

      await user.type(screen.getByPlaceholderText('Эл. почта'), 'test@test.com');
      await user.type(screen.getByPlaceholderText('Пароль'), 'Password1!@');

      fireEvent.submit(container.querySelector('form')!);

      await waitFor(() => {
        expect(
          screen.getByText('Пользователь с таким email не найден'),
        ).toBeInTheDocument();
      });
    });

    it('показывает ошибку от сервера (пароль)', async () => {
      const login = jest.fn().mockRejectedValue({ message: 'Неверный пароль' });
      setupAuth({ login });

      const user = userEvent.setup();
      const { container } = render(<AuthModal isOpen={true} onClose={onClose} />);

      await user.type(screen.getByPlaceholderText('Эл. почта'), 'test@test.com');
      await user.type(screen.getByPlaceholderText('Пароль'), 'Password1!@');

      fireEvent.submit(container.querySelector('form')!);

      await waitFor(() => {
        expect(screen.getByText('Неверный пароль')).toBeInTheDocument();
      });
    });
  });

  describe('закрытие', () => {
    it('закрывается по клику на оверлей', async () => {
      const user = userEvent.setup();
      const { container } = render(<AuthModal isOpen={true} onClose={onClose} />);

      const overlay = container.firstChild as HTMLElement;
      await user.click(overlay);

      expect(onClose).toHaveBeenCalled();
    });

    it('закрывается по Esc', () => {
      render(<AuthModal isOpen={true} onClose={onClose} />);
      fireEvent.keyDown(document, { key: 'Escape' });
      expect(onClose).toHaveBeenCalled();
    });

    it('не закрывается при клике внутри модалки', async () => {
      const user = userEvent.setup();
      render(<AuthModal isOpen={true} onClose={onClose} />);

      await user.click(screen.getByPlaceholderText('Эл. почта'));
      expect(onClose).not.toHaveBeenCalled();
    });
  });
});

/* 
Что проверяет:

Рендер / не рендер по isOpen.

Переключение режимов (login ↔ register) + сброс полей.

Валидация: пустые поля, неверный email, короткий пароль, несовпадение.

Успешный логин/регистрация → вызов login/register + onClose.

Ошибки сервера → текст в модалке.

Закрытие: оверлей, Esc, не закрывается при клике внутри.
*/