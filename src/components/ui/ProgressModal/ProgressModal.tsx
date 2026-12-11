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
    exercises: ExerciseProgress[];
    onSave: (updated: ExerciseProgress[]) => Promise<void>;
}

export function ProgressModal({ isOpen, onClose, exercises, onSave }: ProgressModalProps) {
    const [values, setValues] = useState<Record<string, string>>({});
    const [isSaving, setIsSaving] = useState(false);
    const [saveError, setSaveError] = useState<string | null>(null);

    useEffect(() => {
        if (isOpen) {
            const initial = exercises.reduce((acc, ex) => {
                acc[ex.id] = ex.value > 0 ? String(ex.value) : '';
                return acc;
            }, {} as Record<string, string>);
            setValues(initial);
            setSaveError(null);
            setIsSaving(false);
        }
    }, [isOpen, exercises]);

    useEffect(() => {
        if (!isOpen) return;
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape' && !isSaving) onClose();
        };
        document.addEventListener('keydown', handleKeyDown);
        document.body.style.overflow = 'hidden';
        return () => {
            document.removeEventListener('keydown', handleKeyDown);
            document.body.style.overflow = '';
        };
    }, [isOpen, onClose, isSaving]);

    if (!isOpen) return null;

    const handleChange = (id: string, value: string) => {
        const sanitized = value.replace(/\D/g, '');
        setValues((prev) => ({ ...prev, [id]: sanitized }));
        if (saveError) setSaveError(null);
    };

    const handleSave = async () => {
        if (isSaving) return;
        const updated = exercises.map((ex) => {
            const raw = values[ex.id] || '0';
            return { ...ex, value: parseInt(raw, 10) || 0 };
        });

        setIsSaving(true);
        setSaveError(null);
        try {
            await onSave(updated);
            onClose();
        } catch (err: unknown) {
            const message =
                typeof err === 'object' && err !== null && 'message' in err
                    ? String((err as { message?: unknown }).message ?? 'Не удалось сохранить прогресс')
                    : 'Не удалось сохранить прогресс';
            setSaveError(message);
        } finally {
            setIsSaving(false);
        }
    };

    const handleOverlayClick = () => {
        if (!isSaving) onClose();
    };

    return (
        <div className={styles.overlay} onClick={handleOverlayClick}>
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
                                    disabled={isSaving}
                                />
                            </div>
                        ))}
                    </div>

                    {saveError && <p className={styles.error}>{saveError}</p>}

                    <button
                        type="button"
                        className={styles.saveButton}
                        onClick={handleSave}
                        disabled={isSaving}
                    >
                        {isSaving ? 'Сохранение…' : 'Сохранить'}
                    </button>
                </div>
            </div>
        </div>
    );
}