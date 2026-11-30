import styles from './FitSection.module.css';

interface FitItem {
    id: number;
    text: string;
}

interface FitSectionProps {
    title: string;
    items: FitItem[];
}

export function FitSection({ title, items }: FitSectionProps) {
    return (
        <section className={styles.section}>
            <h2 className={styles.title}>{title}</h2>
            <div className={styles.grid}>
                {items.map((item) => (
                    <div key={item.id} className={styles.card}>
                        <span className={styles.number}>{item.id}</span>
                        <p className={styles.text}>{item.text}</p>
                    </div>
                ))}
            </div>
        </section>
    );
}