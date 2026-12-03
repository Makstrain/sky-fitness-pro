import styles from './ProfileCourseCard.module.css';
import calendarIcon from '../../../assets/images/icons/Calendar.png';
import timeIcon from '../../../assets/images/icons/Time.png';
import signalIcon from '../../../assets/images/icons/mingcute_signal-fill.png';
import circleMinusIcon from '../../../assets/images/icons/circle-.png';

interface ProfileCourseCardProps {
    title: string;
    image: string;
    days: string;
    duration: string;
    difficulty: string;
    progress: number;
    imageClass?: string; // имя ключа модификатора, например 'imageYoga'
    onRemove?: () => void;
    onActionClick?: () => void; // <-- ДОБАВЛЕНО
    isRemoving?: boolean;
}

export function ProfileCourseCard({
    title,
    image,
    days,
    duration,
    difficulty,
    progress,
    imageClass,
    onRemove,
    onActionClick,
    isRemoving = false,
}: ProfileCourseCardProps) {
    const imgClassName = [
        styles.image,
        imageClass
            ? styles[imageClass.replace('skillImage', 'image') as keyof typeof styles]
            : '',
    ]
        .filter(Boolean)
        .join(' ');

    const clampedProgress = Math.min(100, Math.max(0, progress));

    const buttonText =
        clampedProgress === 0
            ? 'Начать тренировки'
            : clampedProgress === 100
                ? 'Начать заново'
                : 'Продолжить';

    return (
        <div className={styles.card}>
            <div className={styles.imageWrapper}>
                <img src={image} alt={title} className={imgClassName} />
                <button
                    type="button"
                    className={styles.removeButton}
                    aria-label="Удалить курс"
                    title="Удалить курс"
                    onClick={onRemove}
                    disabled={isRemoving}
                >
                    <img src={circleMinusIcon} alt="" className={styles.removeIcon} />
                </button>
            </div>

            <div className={styles.content}>
                <h3 className={styles.title}>{title}</h3>

                <div className={styles.chips}>
                    <div className={styles.chipRow}>
                        <span className={styles.chip}>
                            <img src={calendarIcon} alt="" className={styles.chipIcon} />
                            {days}
                        </span>
                        <span className={styles.chip}>
                            <img src={timeIcon} alt="" className={styles.chipIcon} />
                            {duration}
                        </span>
                    </div>
                    <div className={styles.chipRow}>
                        <span className={styles.chip}>
                            <img src={signalIcon} alt="" className={styles.chipIcon} />
                            {difficulty}
                        </span>
                    </div>
                </div>

                <div className={styles.progressBlock}>
                    <span className={styles.progressText}>Прогресс: {clampedProgress}%</span>
                    <div className={styles.progressTrack}>
                        <div
                            className={styles.progressFill}
                            style={{ width: `${clampedProgress}%` }}
                        />
                    </div>
                </div>

                <button type="button" className={styles.actionButton} onClick={onActionClick}>
                    {buttonText}
                </button>
            </div>
        </div>
    );
}