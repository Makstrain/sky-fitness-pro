import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import styles from './Header.module.css';
import { Button } from '../../ui/Button/Button';
import { UserMenu } from '../../ui/UserMenu/UserMenu';
import { AuthModal } from '../../ui/AuthModal/AuthModal'; // <-- ДОБАВЛЕНО
import { useAuth } from '../../../context/AuthContext';
import logoImg from '../../../assets/images/icons/logo.png';
import profileIcon from '../../../assets/images/icons/Profile.png';
import profileArrow from '../../../assets/images/icons/Profile_arrow.png';
import { Link } from 'react-router-dom';

interface HeaderProps {
  /** Показывать подпись «Онлайн-тренировки для занятий дома». По умолчанию — да. */
  showTagline?: boolean;
}

export function Header({ showTagline = true }: HeaderProps) {
  // Убрали devLogin — он больше не нужен
  const { user, isAuthenticated, logout } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false); // <-- ДОБАВЛЕНО
  const userContainerRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  const handleToggle = () => setIsMenuOpen((prev) => !prev);

  return (
    <header className={styles.header}>
      <div className={styles.logoContainer}>
        <div className={styles.logoWrapper}>
          <Link to="/" className={styles.logoLink}>
            <img src={logoImg} alt="SkyFitnessPro" className={styles.logoImg} />
          </Link>
        </div>
        {showTagline && (
          <div className={styles.taglineWrapper}>
            <p className={styles.tagline}>Онлайн-тренировки для занятий дома</p>
          </div>
        )}
      </div>

      {isAuthenticated && user ? (
        <div className={styles.userContainer} ref={userContainerRef}>
          <button
            type="button"
            className={styles.userTrigger}
            onClick={handleToggle}
            aria-expanded={isMenuOpen}
            aria-haspopup="menu"
          >
            <img src={profileIcon} alt="" className={styles.userAvatar} />
            {/* Выводим email вместо логина (по API имени нет) */}
            <span className={styles.userLogin}>{user.email ?? user.login}</span>
            <img src={profileArrow} alt="" className={styles.userArrow} />
          </button>

          {isMenuOpen && (
            <UserMenu
              user={user}
              onProfile={() => navigate('/profile')}
              onLogout={logout}
              onClose={() => setIsMenuOpen(false)}
            />
          )}
        </div>
      ) : (
        // Кнопка открывает модалку авторизации
        <Button onClick={() => setIsAuthModalOpen(true)}>Войти</Button>
      )}

      {/* Модалка авторизации — рендерим всегда, она сама скрывается при isOpen=false */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
      />
    </header>
  );
}