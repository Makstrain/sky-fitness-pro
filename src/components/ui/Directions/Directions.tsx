import styles from './Directions.module.css';
import sparkleIcon from '../../../assets/images/icons/Sparcle.png';

interface DirectionsProps {
    title: string;
    items: string[];
}

export function Directions({ title, items }: DirectionsProps) {
    return (
        <section className={styles.section}>
            <h2 className={styles.title}>{title}</h2>
            <div className={styles.container}>
                <ul className={styles.grid}>
                    {items.map((item, index) => (
                        <li key={index} className={styles.item}>
                            <img src={sparkleIcon} alt="" className={styles.icon} />
                            <span className={styles.text}>{item}</span>
                        </li>
                    ))}
                </ul>
            </div>
        </section>
    );
}