import styles from './CtaSection.module.css';
import { Button } from '../Button/Button';

interface CtaSectionProps {
    isAuthenticated: boolean;
    onClick: () => void;
    isAdded?: boolean;
    isLoading?: boolean;
    error?: string | null;
}

export function CtaSection({
    isAuthenticated,
    onClick,
    isAdded = false,
    isLoading = false,
    error = null,
}: CtaSectionProps) {
    const buttonText = isAdded
        ? 'Курс добавлен'
        : !isAuthenticated
            ? 'Войдите, чтобы добавить курс'
            : isLoading
                ? 'Добавляем…'
                : 'Добавить курс';

    return (
        <section className={styles.section}>
            <div className={styles.content}>
                <h2 className={styles.title}>Начните путь<br />к новому телу</h2>
                <ul className={styles.list}>
                    <li>проработка всех групп мышц</li>
                    <li>тренировка суставов</li>
                    <li>улучшение циркуляции крови</li>
                    <li>упражнения заряжают бодростью</li>
                    <li>помогают противостоять стрессам</li>
                </ul>
                <Button
                    className={styles.button}
                    onClick={onClick}
                    disabled={isAdded || isLoading}
                >
                    {buttonText}
                </Button>
                {error && <p className={styles.error}>{error}</p>}
            </div>
        </section>
    );
}