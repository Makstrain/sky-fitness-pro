// src/pages/Courses/Courses.tsx

import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CourseCard } from '../../components/ui/CourseCard/CourseCard';
import { Button } from '../../components/ui/Button/Button';
import { Header } from '../../components/layout/Header/Header';
import { api } from '../../api/client';
import type { Course } from '../../api/types';
import { getCourseVisual } from '../../utils/courseData';
import styles from './Courses.module.css';
import tailImg from '../../assets/images/icons/tail.png';

export function Courses() {
  const navigate = useNavigate();
  const [courses, setCourses] = useState<Course[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    setError(null);

    api
      .get<Course[]>('/courses')
      .then((data) => {
        if (cancelled) return;
        setCourses([...data].sort((a, b) => a.order - b.order));
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err.message || 'Не удалось загрузить курсы');
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className={styles.page}>
      <Header />

      <section className={styles.hero}>
        <div className={styles.heroText}>
          <h1>
            Начните заниматься <br className={styles.mobileBr} />
            спортом и улучшите <br className={styles.mobileBr} />
            качество жизни
          </h1>
        </div>
        <div className={styles.speechBubble}>
          Измени своё<br />тело за полгода!
          <img src={tailImg} alt="" className={styles.tailImg} />
        </div>
      </section>

      {isLoading && <p className={styles.status}>Загрузка курсов…</p>}
      {error && <p className={styles.status}>{error}</p>}

      <section className={styles.cardsGrid}>
        {courses.map((course) => {
          const visual = getCourseVisual(course.nameEN);
          return (
            <div
              key={course._id}
              onClick={() => navigate(`/course/${course._id}`)}
              className={styles.cardWrapper}
            >
              <CourseCard
                title={course.nameRU}
                image={visual.image}
                days={`${course.durationInDays} дней`}
                duration={`${course.dailyDurationInMinutes.from}-${course.dailyDurationInMinutes.to} мин/день`}
                difficulty={course.difficulty}
                imageClass={styles[visual.imageClass as keyof typeof styles]}
              />
            </div>
          );
        })}
      </section>

      <div className={styles.upButtonWrapper}>
        <Button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
          Наверх ↑
        </Button>
      </div>
    </div>
  );
}