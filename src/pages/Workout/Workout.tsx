import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Header } from '../../components/layout/Header/Header';
import { ProgressModal } from '../../components/ui/ProgressModal/ProgressModal';
import { SuccessModal } from '../../components/ui/SuccessModal/SuccessModal';
import { api } from '../../api/client';
import { getWorkout } from '../../api/workouts';
import { VideoPlayer } from '../../components/ui/VideoPlayer/VideoPlayer';
import {
    getWorkoutProgress,
    saveWorkoutProgress,
} from '../../api/progress';
import type { Course, Workout as WorkoutApi, WorkoutProgress } from '../../api/types';
import styles from './Workout.module.css';

function getErrorMessage(err: unknown, fallback: string): string {
    if (typeof err === 'object' && err !== null && 'message' in err) {
        const message = (err as { message?: unknown }).message;
        if (typeof message === 'string') return message;
    }
    return fallback;
}

export function Workout() {
    const { courseId, workoutId } = useParams<{
        courseId: string;
        workoutId: string;
    }>();

    const [course, setCourse] = useState<Course | null>(null);
    const [workout, setWorkout] = useState<WorkoutApi | null>(null);
    const [progress, setProgress] = useState<WorkoutProgress | null>(null);

    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [isProgressOpen, setIsProgressOpen] = useState(false);
    const [isSuccessOpen, setIsSuccessOpen] = useState(false);

    const [saveError, setSaveError] = useState<string | null>(null);

    const loadProgress = useCallback(async () => {
        if (!courseId || !workoutId) return;
        try {
            const data = await getWorkoutProgress(courseId, workoutId);
            setProgress(data);
        } catch {
            setProgress(null);
        }
    }, [courseId, workoutId]);

    useEffect(() => {
        if (!courseId || !workoutId) return;
        let cancelled = false;
        setIsLoading(true);
        setError(null);

        Promise.all([
            api.get<Course>(`/courses/${courseId}`),
            getWorkout(workoutId),
            getWorkoutProgress(courseId, workoutId).catch(() => null),
        ])
            .then(([courseData, workoutData, progressData]) => {
                if (cancelled) return;
                setCourse(courseData);
                setWorkout(workoutData);
                setProgress(progressData);
            })
            .catch((err: unknown) => {
                if (cancelled) return;
                setError(getErrorMessage(err, 'Не удалось загрузить тренировку'));
            })
            .finally(() => {
                if (!cancelled) setIsLoading(false);
            });

        return () => {
            cancelled = true;
        };
    }, [courseId, workoutId]);

    if (isLoading) {
        return (
            <div className={styles.page}>
                <Header showTagline={false} />
                <p className={styles.status}>Загрузка…</p>
            </div>
        );
    }

    if (error || !course || !workout) {
        return (
            <div className={styles.page}>
                <Header showTagline={false} />
                <p className={styles.status}>
                    {error || (!course ? 'Курс не найден' : 'Тренировка не найдена')}
                </p>
            </div>
        );
    }

    const exercises = workout.exercises ?? [];

    const progressData: number[] = Array.isArray(progress?.progressData)
        ? progress.progressData
        : exercises.map(() => 0);

    const getExercisePercent = (index: number): number => {
        const exercise = exercises[index];
        if (!exercise || exercise.quantity === 0) return 0;
        const value = progressData[index] ?? 0;
        return Math.min(100, Math.round((value / exercise.quantity) * 100));
    };

    const modalExercises = exercises.map((ex, index) => ({
        id: ex._id,
        title: ex.name,
        value: progressData[index] ?? 0,
    }));

    const handleSaveProgress = async (updated: { id: string; title: string; value: number }[]) => {
        if (!courseId || !workoutId) return;

        const newProgressData = exercises.map((ex) => {
            const found = updated.find((u) => u.id === ex._id);
            return found ? found.value : 0;
        });

        setSaveError(null);
        try {
            await saveWorkoutProgress(courseId, workoutId, newProgressData);
            await loadProgress();
            setIsProgressOpen(false);
            setIsSuccessOpen(true);
        } catch (err: unknown) {
            setSaveError(getErrorMessage(err, 'Не удалось сохранить прогресс'));
        }
    };

    return (
        <div className={styles.page}>
            <Header showTagline={false} />

            <h1 className={styles.title}>{course.nameRU}</h1>

            <div className={styles.videoWrapper}>
                <VideoPlayer src={workout.video} title={workout.name} />
            </div>

            <div className={styles.exercisesContainer}>
                <h2 className={styles.exercisesTitle}>{workout.name}</h2>

                <div className={styles.exercisesGrid}>
                    {exercises.map((ex, index) => {
                        const percent = getExercisePercent(index);
                        return (
                            <div key={ex._id} className={styles.exerciseItem}>
                                <span className={styles.exerciseName}>
                                    {ex.name} {percent}%
                                </span>
                                <div className={styles.progressBarWrapper}>
                                    <div
                                        className={styles.progressBarFill}
                                        style={{ width: `${percent}%` }}
                                    />
                                </div>
                            </div>
                        );
                    })}
                </div>

                <button
                    type="button"
                    className={styles.fillProgressButton}
                    onClick={() => setIsProgressOpen(true)}
                >
                    Заполнить свой прогресс
                </button>

                {saveError && <p className={styles.error}>{saveError}</p>}
            </div>

            <ProgressModal
                isOpen={isProgressOpen}
                onClose={() => setIsProgressOpen(false)}
                exercises={modalExercises}
                onSave={handleSaveProgress}
            />

            <SuccessModal
                isOpen={isSuccessOpen}
                onClose={() => setIsSuccessOpen(false)}
            />
        </div>
    );
}