import { useState } from 'react';
import styles from './VideoPlayer.module.css';

interface VideoPlayerProps {
    src: string;
    title: string;
}

export function VideoPlayer({ src, title }: VideoPlayerProps) {
    const [hasError, setHasError] = useState(false);

    if (!src || hasError) {
        return (
            <div className={styles.wrapper}>
                <div className={styles.placeholder}>Видео недоступно</div>
            </div>
        );
    }

    return (
        <div className={styles.wrapper}>
            <iframe
                className={styles.iframe}
                src={src}
                title={title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                onError={() => setHasError(true)}
            />
        </div>
    );
}