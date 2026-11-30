import { useParams } from 'react-router-dom';
import { useState } from 'react';
import { Header } from '../../components/layout/Header/Header';
import { ProgressModal, type ExerciseProgress } from '../../components/ui/ProgressModal/ProgressModal';
import { courseVisuals } from '../../utils/courseData';
import { SuccessModal } from '../../components/ui/SuccessModal/SuccessModal';
import styles from './Workout.module.css';

// Исходный список упражнений (9 штук, как на макете)
const initialExercises: ExerciseProgress[] = [
    { id: 'e1', title: 'Наклоны вперед', value: 0 },
    { id: 'e2', title: 'Наклоны назад', value: 0 },
    { id: 'e3', title: 'Поднятие ног, согнутых в коленях', value: 0 },
    { id: 'e4', title: 'Наклоны вперед', value: 0 },
    { id: 'e5', title: 'Наклоны назад', value: 0 },
    { id: 'e6', title: 'Поднятие ног, согнутых в коленях', value: 0 },
    { id: 'e7', title: 'Наклоны вперед', value: 0 },
    { id: 'e8', title: 'Наклоны назад', value: 0 },
    { id: 'e9', title: 'Поднятие ног, согнутых в коленях', value: 0 },
];

export function Workout() {
    const { courseId } = useParams<{ courseId: string }>();
    const [isProgressModalOpen, setIsProgressModalOpen] = useState(false);
    const [isSuccessOpen, setIsSuccessOpen] = useState(false);
    const [exercises, setExercises] = useState<ExerciseProgress[]>(initialExercises);

    const visual = courseVisuals[courseId || '1'] || courseVisuals['1'];

    const handleOpenProgress = () => setIsProgressModalOpen(true);
    const handleCloseProgress = () => setIsProgressModalOpen(false);
    const handleCloseSuccess = () => setIsSuccessOpen(false);

    const handleSaveProgress = (updated: ExerciseProgress[]) => {
        setExercises((prev) => {
            const next = [...prev];
            updated.forEach((u) => {
                const idx = next.findIndex((e) => e.id === u.id);
                if (idx !== -1) next[idx] = u;
            });
            return next;
        });

        // Закрываем модалку ввода и показываем успех
        setIsProgressModalOpen(false);
        setIsSuccessOpen(true);
    };
    // Для демо: считаем, что 100 повторений = 100% прогресса.
    // Ограничиваем сверху 100%.
    const getProgressPercent = (value: number) => Math.min(100, value);

    // Проверяем, есть ли хоть какой-то прогресс, чтобы менять текст кнопки
    const hasProgress = exercises.some(ex => ex.value > 0);

    return (
        <div className={styles.page}>
            <Header showTagline={false} />

            <h1 className={styles.title}>{visual.title}</h1>

            {/* Блок с видео (пока заглушка) */}
            <div className={styles.videoWrapper}>
                <div className={styles.videoPlaceholder}>
                    <span>Видео-плеер (YouTube)</span>
                </div>
            </div>

            {/* Блок с упражнениями */}
            <div className={styles.exercisesContainer}>
                <h2 className={styles.exercisesTitle}>Упражнения тренировки 2</h2>

                <div className={styles.exercisesGrid}>
                    {exercises.map((ex) => (
                        <div key={ex.id} className={styles.exerciseItem}>
                            <span className={styles.exerciseName}>
                                {ex.title} {ex.value}%
                            </span>
                            <div className={styles.progressBarWrapper}>
                                <div
                                    className={styles.progressBarFill}
                                    style={{ width: `${getProgressPercent(ex.value)}%` }}
                                />
                            </div>
                        </div>
                    ))}
                </div>

                <button
                    type="button"
                    className={styles.fillProgressButton}
                    onClick={handleOpenProgress}
                >
                    {hasProgress ? 'Обновить свой прогресс' : 'Заполнить свой прогресс'}
                </button>
            </div>

            {/* Модалка заполнения прогресса */}
            <ProgressModal
                isOpen={isProgressModalOpen}
                onClose={handleCloseProgress}
                exercises={exercises}
                onSave={handleSaveProgress}
            />
            {/* Модалка успеха */}
            <SuccessModal
                isOpen={isSuccessOpen}
                onClose={handleCloseSuccess}
            />
        </div>
    );
}