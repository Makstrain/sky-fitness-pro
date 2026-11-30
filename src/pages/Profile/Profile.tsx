import { useEffect, useMemo, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Header } from '../../components/layout/Header/Header';
import { ProfileCourseCard } from '../../components/ui/ProfileCourseCard/ProfileCourseCard';
import { WorkoutModal, type Workout } from '../../components/ui/WorkoutModal/WorkoutModal';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../api/client';
import type { Course } from '../../api/types';
import { getCourseVisual } from '../../utils/courseData';
import noPhoto from '../../assets/images/icons/Profile_nofoto.png';
import styles from './Profile.module.css';

const mockWorkouts: Workout[] = [
    { id: 'w1', title: 'Утренняя практика', subtitle: 'Йога на каждый день / 1 день', isCompleted: false },
    { id: 'w2', title: 'Красота и здоровье', subtitle: 'Йога на каждый день / 2 день', isCompleted: false },
    { id: 'w3', title: 'Асаны стоя', subtitle: 'Йога на каждый день / 3 день', isCompleted: false },
    { id: 'w4', title: 'Растягиваем мышцы бедра', subtitle: 'Йога на каждый день / 4 день', isCompleted: false },
    { id: 'w5', title: 'Гибкость спины', subtitle: 'Йога на каждый день / 5 день', isCompleted: false },
];

export function Profile() {
    const { user, isAuthenticated, logout } = useAuth();
    const navigate = useNavigate();

    const [courses, setCourses] = useState<Course[]>([]);
    const [isCoursesLoading, setIsCoursesLoading] = useState(true);
    const [coursesError, setCoursesError] = useState<string | null>(null);

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [activeCourseId, setActiveCourseId] = useState('1');
    const [activeProgress, setActiveProgress] = useState(0);

    // Загружаем все курсы один раз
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

    // Фильтруем: только выбранные пользователем
    const myCourses = useMemo(() => {
        const selected = user?.selectedCourses ?? [];
        return courses.filter((c) => selected.includes(c._id));
    }, [courses, user]);

    const currentWorkouts = useMemo(() => {
        return mockWorkouts.map((w, index) => {
            const completedCount = Math.floor((activeProgress / 100) * mockWorkouts.length);
            return { ...w, isCompleted: index < completedCount };
        });
    }, [activeProgress]);

    if (!isAuthenticated || !user) {
        return <Navigate to="/" replace />;
    }

    const displayName = user.email ?? user.login;

    const handleStartCourse = (courseId: string, progress: number) => {
        setActiveCourseId(courseId);
        setActiveProgress(progress);
        setIsModalOpen(true);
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
                {!isCoursesLoading && !coursesError && myCourses.length === 0 && (
                    <p className={styles.status}>У вас пока нет добавленных курсов</p>
                )}

                <div className={styles.coursesGrid}>
                    {myCourses.map((course) => {
                        const visual = getCourseVisual(course.nameEN);
                        const progress = 0; // TODO: заменить на реальный прогресс из API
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
                                onActionClick={() => handleStartCourse(course._id, progress)}
                            />
                        );
                    })}
                </div>
            </section>

            <WorkoutModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                workouts={currentWorkouts}
                onStart={(workoutId) => {
                    navigate(`/course/${activeCourseId}/workout/${workoutId}`);
                }}
            />
        </div>
    );
}