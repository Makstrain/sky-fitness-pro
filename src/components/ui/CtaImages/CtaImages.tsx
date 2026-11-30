import styles from './CtaImages.module.css';
import runnerImg from '../../../assets/images/courses/runner.png';
import vectorImg from '../../../assets/images/icons/Vector.png';
import vectorSmallImg from '../../../assets/images/icons/VectorSmall.png';
import vectorMobileImg from '../../../assets/images/icons/VectorMobile.png'; // <--- Новый импорт

export function CtaImages() {
    return (
        <>
            <div className={styles.vectorWrapper}>
                {/* Подставляем мобильную картинку для экранов <= 768px */}
                <picture>
                    <source media="(max-width: 768px)" srcSet={vectorMobileImg} />
                    <img src={vectorImg} alt="" className={styles.vector} />
                </picture>

                <img src={vectorSmallImg} alt="" className={styles.vectorSmall} />
            </div>

            <div className={styles.runnerWrapper}>
                <img src={runnerImg} alt="Бегун" className={styles.runner} />
            </div>
        </>
    );
}