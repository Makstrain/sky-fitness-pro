import { useEffect, useMemo, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Header } from '../../components/layout/Header/Header';
import { ProfileCourseCard } from '../../components/ui/ProfileCourseCard/ProfileCourseCard';
import { WorkoutModal, type WorkoutOption } from '../../components/ui/WorkoutModal/WorkoutModal';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../api/client';
import { getCourseWorkouts } from '../../api/courses';
import { getCourseProgress, type CourseProgress } from '../../api/progress';
import { removeCourseFromUser } from '../../api/users';
import type { Course, Workout } from '../../api/types';
import { getCourseVisual } from '../../utils/courseData';
import noPhoto from '../../assets/images/icons/Profile_nofoto.png';
import styles from './Profile.module.css';

export function Profile() {
    const { user, isAuthenticated, logout, refreshUser } = useAuth();
    const navigate = useNavigate();

    const [courses, setCourses] = useState<Course[]>([]);
    const [isCoursesLoading, setIsCoursesLoading] = useState(true);
    const [coursesError, setCoursesError] = useState<string | null>(null);

    const [courseProgressMap, setCourseProgressMap] = useState<
        Record<string, CourseProgress | null>
    >({});

    // Кэш: courseId -> { workoutId -> сумма quantity по упражнениям }
    const [workoutTotals, setWorkoutTotals] = useState<
        Record<string, Record<string, number>>
    >({});

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [activeCourseId, setActiveCourseId] = useState('');
    const [workouts, setWorkouts] = useState<Workout[]>([]);
    const [isWorkoutsLoading, setIsWorkoutsLoading] = useState(false);
    const [workoutsError, setWorkoutsError] = useState<string | null>(null);

    // Удаление курса
    const [removingId, setRemovingId] = useState<string | null>(null);
    const [removeError, setRemoveError] = useState<string | null>(null);

    // 1. Загружаем все курсы
    useEffect(() => {
        if (!isAuthenticated) return;
        let cancelled = false;
        setIsCoursesLoading(true);
        api
            .get<Course[]>('/courses')
            .then((data) => {
                if (!cancelled) setCourses(data);
            })
            .catch((err) => {
                if (!cancelled) setCoursesError(err.message || 'Не удалось загрузить курсы');
            })
            .finally(() => {
                if (!cancelled) setIsCoursesLoading(false);
            });
        return () => {
            cancelled = true;
        };
    }, [isAuthenticated]);

    // 2. Мои курсы (из selectedCourses)
    const myCourses = useMemo(() => {
        const selected = user?.selectedCourses ?? [];
        return courses.filter((c) => selected.includes(c._id));
    }, [courses, user]);

    // 3. Загружаем прогресс по каждому курсу
    useEffect(() => {
        if (myCourses.length === 0) return;
        let cancelled = false;

        Promise.all(
            myCourses.map((c) => getCourseProgress(c._id).catch(() => null)),
        ).then((results) => {
            if (cancelled) return;
            const map: Record<string, CourseProgress | null> = {};
            myCourses.forEach((c, i) => {
                map[c._id] = results[i];
            });
            setCourseProgressMap(map);
        });

        return () => {
            cancelled = true;
        };
    }, [myCourses]);

    // 4. Догружаем тренировки, чтобы знать сумму quantity по каждой
    useEffect(() => {
        const entries = Object.entries(courseProgressMap);
        if (entries.length === 0) return;
        let cancelled = false;

        const load = async () => {
            const newTotals: Record<string, Record<string, number>> = {};

            for (const [courseId, cp] of entries) {
                if (!cp) continue;
                try {
                    const workoutsData = await getCourseWorkouts(courseId);
                    const map: Record<string, number> = {};
                    workoutsData.forEach((w) => {
                        const total = (w.exercises ?? []).reduce(
                            (sum, ex) => sum + (ex.quantity || 0),
                            0,
                        );
                        map[w._id] = total;
                    });
                    newTotals[courseId] = map;
                } catch {
                    // пропускаем курс, если не удалось загрузить
                }
            }

            if (!cancelled) setWorkoutTotals(newTotals);
        };

        load();

        return () => {
            cancelled = true;
        };
    }, [courseProgressMap]);

    // 5. Общий процент курса (по упражнениям)
    const getCoursePercent = (courseId: string): number => {
        const cp = courseProgressMap[courseId];
        if (!cp) return 0;
        if (cp.courseCompleted) return 100;

        const list = cp.workoutsProgress ?? [];
        if (list.length === 0) return 0;

        const totals = workoutTotals[courseId] ?? {};
        let totalDone = 0;
        let totalAll = 0;

        list.forEach((wp) => {
            const total = totals[wp.workoutId] ?? 0;
            const done = (wp.progressData ?? []).reduce((s, v) => s + v, 0);
            totalDone += done;
            totalAll += total;
        });

        if (totalAll === 0) {
            // fallback: доля полностью выполненных тренировок
            const doneCount = list.filter((w) => w.workoutCompleted).length;
            return Math.round((doneCount / list.length) * 100);
        }

        return Math.min(100, Math.round((totalDone / totalAll) * 100));
    };

    // 6. Тренировки для модалки (с отметкой выполненных)
    const workoutOptions: WorkoutOption[] = useMemo(() => {
        const cp = courseProgressMap[activeCourseId];
        const completedMap = new Map<string, boolean>();
        (cp?.workoutsProgress ?? []).forEach((w) => {
            completedMap.set(w.workoutId, w.workoutCompleted);
        });

        return workouts.map((w) => {
            const parts = w.name.split(' / ');
            const title = parts[0];
            const subtitle = parts.length > 1 ? parts.slice(1).join(' / ') : '';

            return {
                id: w._id,
                title,
                subtitle,
                isCompleted: completedMap.get(w._id) ?? false,
            };
        });
    }, [workouts, courseProgressMap, activeCourseId]);

    if (!isAuthenticated || !user) {
        return <Navigate to="/" replace />;
    }

    const displayName = user.email ?? user.login;

    const handleStartCourse = async (courseId: string) => {
        setActiveCourseId(courseId);
        setIsModalOpen(true);
        setIsWorkoutsLoading(true);
        setWorkoutsError(null);
        setWorkouts([]);
        try {
            const data = await getCourseWorkouts(courseId);
            setWorkouts(data);
        } catch (err: any) {
            setWorkoutsError(err.message || 'Не удалось загрузить тренировки');
        } finally {
            setIsWorkoutsLoading(false);
        }
    };

    const handleRemoveCourse = async (courseId: string) => {
        if (removingId) return;
        setRemovingId(courseId);
        setRemoveError(null);
        try {
            await removeCourseFromUser(courseId);
            await refreshUser(); // обновить selectedCourses
        } catch (err: any) {
            setRemoveError(err.message || 'Не удалось удалить курс');
        } finally {
            setRemovingId(null);
        }
    };

    return (
        <div className={styles.page}>
            <Header showTagline={false} />

            <section className={styles.profileSection}>
                <h1 className={styles.title}>Профиль</h1>

                <div className={styles.card}>
                    <img src={noPhoto} alt="Аватар" className={styles.avatar} />

                    <div className={styles.info}>
                        <h2 className={styles.name}>{displayName}</h2>

                        <button type="button" className={styles.logoutButton} onClick={logout}>
                            Выйти
                        </button>
                    </div>
                </div>
            </section>

            <section className={styles.coursesSection}>
                <h2 className={styles.sectionTitle}>Мои курсы</h2>

                {isCoursesLoading && <p className={styles.status}>Загрузка курсов…</p>}
                {coursesError && <p className={styles.status}>{coursesError}</p>}
                {removeError && <p className={styles.status}>{removeError}</p>}
                {!isCoursesLoading && !coursesError && myCourses.length === 0 && (
                    <p className={styles.status}>У вас пока нет добавленных курсов</p>
                )}

                <div className={styles.coursesGrid}>
                    {myCourses.map((course) => {
                        const visual = getCourseVisual(course.nameEN);
                        const progress = getCoursePercent(course._id);
                        return (
                            <ProfileCourseCard
                                key={course._id}
                                title={course.nameRU}
                                image={visual.image}
                                days={`${course.durationInDays} дней`}
                                duration={`${course.dailyDurationInMinutes.from}-${course.dailyDurationInMinutes.to} мин/день`}
                                difficulty={course.difficulty}
                                progress={progress}
                                imageClass={visual.imageClass}
                                onRemove={() => handleRemoveCourse(course._id)}
                                isRemoving={removingId === course._id}
                                onActionClick={() => handleStartCourse(course._id)}
                            />
                        );
                    })}
                </div>
            </section>

            {isWorkoutsLoading && isModalOpen && (
                <div className={styles.statusOverlay}>
                    <p className={styles.status}>Загрузка тренировок…</p>
                </div>
            )}
            {workoutsError && isModalOpen && (
                <div className={styles.statusOverlay}>
                    <p className={styles.status}>{workoutsError}</p>
                </div>
            )}

            <WorkoutModal
                isOpen={isModalOpen && !isWorkoutsLoading && !workoutsError}
                onClose={() => setIsModalOpen(false)}
                workouts={workoutOptions}
                onStart={(workoutId) => {
                    navigate(`/course/${activeCourseId}/workout/${workoutId}`);
                }}
            />
        </div>
    );
}