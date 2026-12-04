import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Header } from '../../components/layout/Header/Header';
import { FitSection } from '../../components/ui/FitSection/FitSection';
import { Directions } from '../../components/ui/Directions/Directions';
import { CtaImages } from '../../components/ui/CtaImages/CtaImages';
import { CtaSection } from '../../components/ui/CtaSection/CtaSection';
import { AuthModal } from '../../components/ui/AuthModal/AuthModal';
import { api } from '../../api/client';
import { addCourseToUser } from '../../api/users';
import type { Course } from '../../api/types';
import { getCourseVisual } from '../../utils/courseData';
import { useAuth } from '../../context/AuthContext';
import styles from './CourseDetail.module.css';

function getErrorMessage(err: unknown, fallback: string): string {
    if (typeof err === 'object' && err !== null && 'message' in err) {
        const message = (err as { message?: unknown }).message;
        if (typeof message === 'string') return message;
    }
    return fallback;
}

export function CourseDetail() {
    const { id } = useParams<{ id: string }>();
    const { isAuthenticated, user, refreshUser } = useAuth();
    const [course, setCourse] = useState<Course | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
    const [isAdding, setIsAdding] = useState(false);
    const [addError, setAddError] = useState<string | null>(null);

    const isAdded = !!id && !!user?.selectedCourses?.includes(id);

    useEffect(() => {
        if (!id) return;
        let cancelled = false;
        setIsLoading(true);
        setError(null);

        api
            .get<Course>(`/courses/${id}`)
            .then((data) => {
                if (!cancelled) setCourse(data);
            })
            .catch((err: unknown) => {
                if (!cancelled) {
                    setError(getErrorMessage(err, 'Не удалось загрузить курс'));
                }
            })
            .finally(() => {
                if (!cancelled) setIsLoading(false);
            });

        return () => {
            cancelled = true;
        };
    }, [id]);

    const handleCtaClick = async () => {
        if (!isAuthenticated) {
            setIsAuthModalOpen(true);
            return;
        }
        if (!id || isAdding || isAdded) return;

        setIsAdding(true);
        setAddError(null);
        try {
            await addCourseToUser(id);
            await refreshUser();
        } catch (err: unknown) {
            setAddError(getErrorMessage(err, 'Не удалось добавить курс'));
        } finally {
            setIsAdding(false);
        }
    };

    if (isLoading) {
        return (
            <div className={styles.page}>
                <Header />
                <p className={styles.status}>Загрузка…</p>
            </div>
        );
    }

    if (error || !course) {
        return (
            <div className={styles.page}>
                <Header />
                <p className={styles.status}>{error || 'Курс не найден'}</p>
            </div>
        );
    }

    const visual = getCourseVisual(course.nameEN);
    const skillClass = visual.imageClass?.replace('image', 'skillImage');
    const imageClassName = skillClass
        ? `${styles.skillCardImage} ${styles[skillClass as keyof typeof styles]}`
        : styles.skillCardImage;

    const fitItems = course.fitting.map((text, index) => ({
        id: index + 1,
        text,
    }));

    return (
        <div className={styles.page}>
            <Header />

            <section className={styles.skillCard} style={{ backgroundColor: visual.bgColor }}>
                <h1 className={styles.skillCardTitle}>{course.nameRU}</h1>
                <div className={styles.skillCardImageWrapper}>
                    <img src={visual.image} alt={course.nameRU} className={imageClassName} />
                </div>
            </section>

            <FitSection title="Подойдет для вас, если:" items={fitItems} />
            <Directions title="Направления" items={course.directions} />

            <div className={styles.ctaWrapper}>
                <CtaImages />
                <CtaSection
                    isAuthenticated={isAuthenticated}
                    onClick={handleCtaClick}
                    isAdded={isAdded}
                    isLoading={isAdding}
                    error={addError}
                />
            </div>

            <AuthModal
                isOpen={isAuthModalOpen}
                onClose={() => setIsAuthModalOpen(false)}
            />
        </div>
    );
}