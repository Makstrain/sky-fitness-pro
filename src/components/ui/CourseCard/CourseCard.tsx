import styles from './CourseCard.module.css';
import calendarIcon from '../../../assets/images/icons/Calendar.png';
import timeIcon from '../../../assets/images/icons/Time.png';
import signalIcon from '../../../assets/images/icons/mingcute_signal-fill.png';
import circleIcon from '../../../assets/images/icons/circle.png'; 

interface CourseCardProps {
  title: string;
  image: string;
  days: string;
  duration: string;
  difficulty: string;
  imageClass?: string; // Необязательный класс для позиционирования картинки
}

export function CourseCard({ 
  title, 
  image, 
  days, 
  duration, 
  difficulty, 
  imageClass 
}: CourseCardProps) {
  // Склеиваем базовый класс картинки с переданным модификатором (если он есть)
  const imgClassName = [styles.image, imageClass].filter(Boolean).join(' ');

  return (
    <div className={styles.card}>
      <div className={styles.imageWrapper}>
        <img src={image} alt={title} className={imgClassName} />
        <button className={styles.addButton} aria-label="Добавить курс">
             <img src={circleIcon} alt="" className={styles.addIcon} />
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
      </div>
    </div>
  );
}