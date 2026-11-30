import { useEffect, useRef } from 'react';
import type { User } from '../../../api/types';
import styles from './UserMenu.module.css';

interface UserMenuProps {
    user: User;
    onProfile: () => void;
    onLogout: () => void;
    onClose: () => void;
}

export function UserMenu({ user, onProfile, onLogout, onClose }: UserMenuProps) {
    const menuRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleMouseDown = (event: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                onClose();
            }
        };
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') onClose();
        };

        document.addEventListener('mousedown', handleMouseDown);
        document.addEventListener('keydown', handleKeyDown);
        return () => {
            document.removeEventListener('mousedown', handleMouseDown);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [onClose]);

    const handleProfile = () => {
        onProfile();
        onClose();
    };

    const handleLogout = () => {
        onLogout();
        onClose();
    };

    return (
        <div ref={menuRef} className={styles.menu}>
            <div className={styles.userInfo}>
                <span className={styles.login}>{user.login}</span>
                {user.email && <span className={styles.email}>{user.email}</span>}
            </div>

            <div className={styles.actions}>
                <button
                    type="button"
                    className={`${styles.menuButton} ${styles.profileButton}`}
                    onClick={handleProfile}
                >
                    Мой профиль
                </button>
                <button
                    type="button"
                    className={`${styles.menuButton} ${styles.logoutButton}`}
                    onClick={handleLogout}
                >
                    Выйти
                </button>
            </div>
        </div>
    );
}