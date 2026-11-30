import { useEffect, useState } from 'react';
import styles from './ProgressModal.module.css';

export interface ExerciseProgress {
    id: string;
    title: string;
    value: number;
}

interface ProgressModalProps {
    isOpen: boolean;
    onClose: () => void;
    exercises: ExerciseProgress[]; // сюда будем передавать только 3 упражнения
    onSave: (updated: ExerciseProgress[]) => void;
}

export function ProgressModal({ isOpen, onClose, exercises, onSave }: ProgressModalProps) {
    const [values, setValues] = useState<Record<string, string>>({});

    // При открытии заполняем инпуты текущими значениями (или пустой строкой для placeholder)
    useEffect(() => {
        if (isOpen) {
            const initial = exercises.reduce((acc, ex) => {
                acc[ex.id] = ex.value > 0 ? String(ex.value) : '';
                return acc;
            }, {} as Record<string, string>);
            setValues(initial);
        }
    }, [isOpen, exercises]);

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

    const handleChange = (id: string, value: string) => {
        // Разрешаем только цифры
        const sanitized = value.replace(/\D/g, '');
        setValues((prev) => ({ ...prev, [id]: sanitized }));
    };

    const handleSave = () => {
        const updated = exercises.map((ex) => {
            const raw = values[ex.id] || '0';
            return { ...ex, value: parseInt(raw, 10) || 0 };
        });
        onSave(updated);
        onClose();
    };

    return (
        <div className={styles.overlay} onClick={onClose}>
            <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
                <h2 className={styles.title}>Мой прогресс</h2>

                <div className={styles.content}>
                    <div className={styles.fields}>
                        {exercises.map((ex) => (
                            <div key={ex.id} className={styles.fieldWrapper}>
                                <label className={styles.label}>{ex.title}</label>
                                <input
                                    type="text"
                                    inputMode="numeric"
                                    className={styles.input}
                                    value={values[ex.id] || ''}
                                    onChange={(e) => handleChange(ex.id, e.target.value)}
                                    placeholder="0"
                                />
                            </div>
                        ))}
                    </div>

                    <button type="button" className={styles.saveButton} onClick={handleSave}>
                        Сохранить
                    </button>
                </div>
            </div>
        </div>
    );
}