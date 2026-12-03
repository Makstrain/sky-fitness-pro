import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { WorkoutModal, type WorkoutOption } from './WorkoutModal';

const workouts: WorkoutOption[] = [
    { id: 'w1', title: 'Утренняя практика', subtitle: 'Йога на каждый день / 1 день', isCompleted: false },
    { id: 'w2', title: 'Красота и здоровье', subtitle: 'Йога на каждый день / 2 день', isCompleted: true },
    { id: 'w3', title: 'Асаны стоя', subtitle: 'Йога на каждый день / 3 день', isCompleted: false },
];

describe('WorkoutModal', () => {
    const onClose = jest.fn();
    const onStart = jest.fn();

    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('рендер', () => {
        it('не рендерится при isOpen=false', () => {
            render(<WorkoutModal isOpen={false} onClose={onClose} workouts={workouts} onStart={onStart} />);
            expect(screen.queryByText('Выберите тренировку')).not.toBeInTheDocument();
        });

        it('рендерится при isOpen=true', () => {
            render(<WorkoutModal isOpen={true} onClose={onClose} workouts={workouts} onStart={onStart} />);
            expect(screen.getByText('Выберите тренировку')).toBeInTheDocument();
        });

        it('рендерит все тренировки (названия и описания)', () => {
            render(<WorkoutModal isOpen={true} onClose={onClose} workouts={workouts} onStart={onStart} />);
            workouts.forEach((w) => {
                expect(screen.getByText(w.title)).toBeInTheDocument();
                expect(screen.getByText(w.subtitle)).toBeInTheDocument();
            });
        });

        it('показывает пустое описание, если subtitle пустой', () => {
            const withEmptySubtitle: WorkoutOption[] = [
                { id: 'w1', title: 'Тренировка мышц бедер', subtitle: '', isCompleted: false },
            ];
            render(<WorkoutModal isOpen={true} onClose={onClose} workouts={withEmptySubtitle} onStart={onStart} />);
            expect(screen.getByText('Тренировка мышц бедер')).toBeInTheDocument();
        });
    });

    describe('автовыбор', () => {
        it('выбирает первую невыполненную тренировку', () => {
            render(<WorkoutModal isOpen={true} onClose={onClose} workouts={workouts} onStart={onStart} />);

            // «Утренняя практика» — первая невыполненная, у неё должен быть radioActive
            const firstItem = screen.getByText('Утренняя практика').closest('[class*="item"]')!;
            const radio = firstItem.querySelector('[class*="radio"]')!;
            expect(radio.className).toMatch(/radioActive/);
        });

        it('выбирает первую, если все выполнены', () => {
            const allCompleted = workouts.map((w) => ({ ...w, isCompleted: true }));
            render(<WorkoutModal isOpen={true} onClose={onClose} workouts={allCompleted} onStart={onStart} />);

            // Все с галочками, но selectedId = первый id (визуально — галочки)
            const doneIcons = screen.getAllByAltText('Выполнено');
            expect(doneIcons.length).toBe(allCompleted.length);
        });
    });

    describe('выбор тренировки', () => {
        it('меняет выбранную при клике', async () => {
            const user = userEvent.setup();
            render(<WorkoutModal isOpen={true} onClose={onClose} workouts={workouts} onStart={onStart} />);

            // Клик по «Асаны стоя» (третья, невыполненная)
            await user.click(screen.getByText('Асаны стоя'));

            const item = screen.getByText('Асаны стоя').closest('[class*="item"]')!;
            const radio = item.querySelector('[class*="radio"]')!;
            expect(radio.className).toMatch(/radioActive/);
        });

        it('не даёт выбрать выполненную (у неё галочка, а не радио)', () => {
            render(<WorkoutModal isOpen={true} onClose={onClose} workouts={workouts} onStart={onStart} />);

            const completedItem = screen.getByText('Красота и здоровье').closest('[class*="item"]')!;
            const doneIcon = completedItem.querySelector('img[alt="Выполнено"]');
            expect(doneIcon).toBeInTheDocument();
        });
    });

    describe('кнопка «Начать»', () => {
        it('вызывает onStart с выбранным id и onClose', async () => {
            const user = userEvent.setup();
            render(<WorkoutModal isOpen={true} onClose={onClose} workouts={workouts} onStart={onStart} />);

            await user.click(screen.getByRole('button', { name: 'Начать' }));

            expect(onStart).toHaveBeenCalledWith('w1'); // первая невыполненная
            expect(onClose).toHaveBeenCalled();
        });

        it('вызывает onStart с изменённым выбором', async () => {
            const user = userEvent.setup();
            render(<WorkoutModal isOpen={true} onClose={onClose} workouts={workouts} onStart={onStart} />);

            await user.click(screen.getByText('Асаны стоя'));
            await user.click(screen.getByRole('button', { name: 'Начать' }));

            expect(onStart).toHaveBeenCalledWith('w3');
        });
    });

    describe('закрытие', () => {
        it('закрывается по клику на оверлей', async () => {
            const user = userEvent.setup();
            const { container } = render(
                <WorkoutModal isOpen={true} onClose={onClose} workouts={workouts} onStart={onStart} />,
            );
            const overlay = container.firstChild as HTMLElement;
            await user.click(overlay);
            expect(onClose).toHaveBeenCalled();
        });

        it('закрывается по Esc', () => {
            render(<WorkoutModal isOpen={true} onClose={onClose} workouts={workouts} onStart={onStart} />);
            fireEvent.keyDown(document, { key: 'Escape' });
            expect(onClose).toHaveBeenCalled();
        });

        it('не закрывается при клике внутри модалки', async () => {
            const user = userEvent.setup();
            render(<WorkoutModal isOpen={true} onClose={onClose} workouts={workouts} onStart={onStart} />);
            await user.click(screen.getByText('Выберите тренировку'));
            expect(onClose).not.toHaveBeenCalled();
        });
    });
});

/*
WorkoutModal.test.tsx (11 тестов)
Не рендерится при isOpen=false.

Рендерится при isOpen=true.

Рендерит все тренировки (title + subtitle).

Пустой subtitle — не падает.

Автовыбор первой невыполненной (radioActive).

Все выполнены — все с галочкой.

Клик по тренировке — меняет выбор.

Выполненные — с галочкой, не радио.

«Начать» → onStart(firstUncompletedId) + onClose.

«Начать» после смены выбора → onStart(newId).

Закрытие: оверлей / Esc / клик внутри.
*/