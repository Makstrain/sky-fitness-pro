import { useEffect, useState } from 'react';
import styles from './WorkoutModal.module.css';
import doneIcon from '../../../assets/images/icons/done.png';

export interface Workout {
    id: string;
    title: string;
    subtitle: string;
    isCompleted: boolean;
}

interface WorkoutModalProps {
    isOpen: boolean;
    onClose: () => void;
    workouts: Workout[];
    onStart: (workoutId: string) => void;
}

export function WorkoutModal({ isOpen, onClose, workouts, onStart }: WorkoutModalProps) {
    const [selectedId, setSelectedId] = useState<string>('');

    // Автовыбор первой невыполненной при открытии.
    useEffect(() => {
        if (isOpen && workouts.length > 0) {
            const firstUncompleted = workouts.find((w) => !w.isCompleted);
            setSelectedId(firstUncompleted ? firstUncompleted.id : workouts[0].id);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isOpen]);

    // Закрытие по Esc и блокировка скролла body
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

    return (
        <div className={styles.overlay} onClick={onClose}>
            <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
                {/* Исправили заголовок: теперь white-space: nowrap в CSS */}
                <h2 className={styles.title}>Выберите тренировку</h2>

                <div className={styles.mainContent}>
                    <div className={styles.listArea}>
                        {/* Нативный скролл с кастомным стилем */}
                        <div className={styles.scrollContainer}>
                            {workouts.map((workout) => {
                                const isSelected = selectedId === workout.id;
                                return (
                                    <div
                                        key={workout.id}
                                        className={styles.item}
                                        onClick={() => setSelectedId(workout.id)}
                                    >
                                        <div className={styles.itemTop}>
                                            <div className={styles.iconWrapper}>
                                                {workout.isCompleted ? (
                                                    <img src={doneIcon} alt="Выполнено" className={styles.doneIcon} />
                                                ) : (
                                                    <div className={`${styles.radio} ${isSelected ? styles.radioActive : ''}`} />
                                                )}
                                            </div>
                                            <div className={styles.textContainer}>
                                                <span className={styles.workoutTitle}>{workout.title}</span>
                                                <span className={styles.workoutSubtitle}>{workout.subtitle}</span>
                                            </div>
                                        </div>
                                        <div className={styles.divider} />
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    <button
                        type="button"
                        className={styles.startButton}
                        onClick={() => {
                            if (selectedId) {
                                onStart(selectedId);
                                onClose();
                            }
                        }}
                    >
                        Начать
                    </button>
                </div>
            </div>
        </div>
    );
}