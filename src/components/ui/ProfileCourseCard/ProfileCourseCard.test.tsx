// src/components/ProfileCourseCard/ProfileCourseCard.test.tsx
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ProfileCourseCard } from './ProfileCourseCard';

const baseProps = {
  title: 'Йога для начинающих',
  image: '/img/yoga.jpg',
  days: 'Пн, Ср, Пт',
  duration: '45 мин',
  difficulty: 'Лёгкий',
  progress: 40,
};

describe('ProfileCourseCard', () => {
  it('рендерит название, чипы и изображение', () => {
    render(<ProfileCourseCard {...baseProps} />);

    expect(screen.getByRole('heading', { name: baseProps.title })).toBeInTheDocument();
    expect(screen.getByText(baseProps.days)).toBeInTheDocument();
    expect(screen.getByText(baseProps.duration)).toBeInTheDocument();
    expect(screen.getByText(baseProps.difficulty)).toBeInTheDocument();

    const img = screen.getByAltText(baseProps.title);
    expect(img).toHaveAttribute('src', baseProps.image);
  });

  it('показывает прогресс и ширину полосы заполнения', () => {
    render(<ProfileCourseCard {...baseProps} />);

    expect(screen.getByText(/Прогресс: 40%/)).toBeInTheDocument();
    const fill = screen.getByText(/Прогресс/).nextElementSibling
      ?.firstElementChild as HTMLElement;
    expect(fill).toHaveStyle({ width: '40%' });
  });

  it.each([
    [0, 'Начать тренировки'],
    [50, 'Продолжить'],
    [100, 'Начать заново'],
  ])('при прогрессе %d%% показывает кнопку «%s»', (progress, text) => {
    render(<ProfileCourseCard {...baseProps} progress={progress} />);
    expect(screen.getByRole('button', { name: text })).toBeInTheDocument();
  });

  it.each([
    [-5, 0], // отрицательный -> 0
    [150, 100], // больше ста -> 100
    [7.7, 7.7], // корректное значение не меняется
  ])('ограничивает прогресс %d до %d', (progress, expected) => {
    render(<ProfileCourseCard {...baseProps} progress={progress} />);

    expect(screen.getByText(`Прогресс: ${expected}%`)).toBeInTheDocument();
    const fill = screen.getByText(/Прогресс/).nextElementSibling
      ?.firstElementChild as HTMLElement;
    expect(fill).toHaveStyle({ width: `${expected}%` });
  });

  it('вызывает onActionClick при клике по основной кнопке', async () => {
    const user = userEvent.setup();
    const onActionClick = jest.fn();
    render(<ProfileCourseCard {...baseProps} onActionClick={onActionClick} />);

    await user.click(screen.getByRole('button', { name: 'Продолжить' }));
    expect(onActionClick).toHaveBeenCalledTimes(1);
  });

  it('вызывает onRemove при клике по кнопке удаления', async () => {
    const user = userEvent.setup();
    const onRemove = jest.fn();
    render(<ProfileCourseCard {...baseProps} onRemove={onRemove} />);

    await user.click(screen.getByRole('button', { name: /удалить курс/i }));
    expect(onRemove).toHaveBeenCalledTimes(1);
  });

  it('блокирует кнопку удаления при isRemoving', async () => {
    const user = userEvent.setup();
    const onRemove = jest.fn();
    render(<ProfileCourseCard {...baseProps} onRemove={onRemove} isRemoving />);

    const removeButton = screen.getByRole('button', { name: /удалить курс/i });
    expect(removeButton).toBeDisabled();

    // клик по disabled-кнопке не должен вызвать обработчик
    await user.click(removeButton).catch(() => { });
    expect(onRemove).not.toHaveBeenCalled();
  });

  it('не падает без обработчиков (onRemove и onActionClick опциональны)', async () => {
    const user = userEvent.setup();
    render(<ProfileCourseCard {...baseProps} />);

    await user.click(screen.getByRole('button', { name: /удалить курс/i }));
    await user.click(screen.getByRole('button', { name: 'Продолжить' }));
    // ошибок нет — тест пройден
  });

  it('применяет модификатор imageClass к изображению', () => {
    render(<ProfileCourseCard {...baseProps} imageClass="imageYoga" />);

    const img = screen.getByAltText(baseProps.title);
    // базовый класс всегда присутствует
    expect(img.className).toContain('image');
    // модификатор imageYoga добавлен (CSS-модули возвращают те же имена в тестах)
    expect(img.className).toContain('imageYoga');
  });
});

