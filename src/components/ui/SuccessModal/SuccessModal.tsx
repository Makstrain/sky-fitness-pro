import { useEffect } from 'react';
import styles from './SuccessModal.module.css';
import doneIcon from '../../../assets/images/icons/done.png'; // У тебя уже есть эта иконка

interface SuccessModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export function SuccessModal({ isOpen, onClose }: SuccessModalProps) {
    // Автоматическое закрытие через 2.5 секунды
    useEffect(() => {
        if (!isOpen) return;
        const timer = setTimeout(() => {
            onClose();
        }, 2500);
        return () => clearTimeout(timer);
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    return (
        <div className={styles.overlay} onClick={onClose}>
            <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
                <h2 className={styles.title}>Ваш прогресс<br />засчитан!</h2>
                {/* Если done.png — это просто птичка, а зелёный круг нужен, 
                    то либо используем картинку с кругом, либо рисуем круг через CSS */}
                <div className={styles.iconWrapper}>
                    <img src={doneIcon} alt="Успешно" className={styles.icon} />
                </div>
            </div>
        </div>
    );
}