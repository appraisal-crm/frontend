import { useAuth } from '@appraisal/auth';
import { Avatar, Button, Spinner } from '@appraisal/ui';
import { LogOut } from 'lucide-react';
import { Suspense, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, Outlet, useLocation, useNavigationType } from 'react-router-dom';
import { Brand } from './Brand';
import { LanguageToggle } from './LanguageToggle';
import { ThemeToggle } from './ThemeToggle';
import styles from './Layout.module.css';

export function Layout() {
  const { user, logout } = useAuth();
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const navigationType = useNavigationType();
  const mainRef = useRef<HTMLElement>(null);
  const name = user?.profile.name ?? user?.profile.preferred_username ?? t('layout.userFallback');

  useEffect(() => {
    if (navigationType !== 'POP') {
      window.scrollTo(0, 0);
      mainRef.current?.focus({ preventScroll: true });
    }
  }, [pathname, navigationType]);

  return (
    <div className={styles.shell}>
      <a className="u-skip" href="#client-content">{t('common.skip')}</a>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <Link to="/" className={styles.brand}><Brand /></Link>
          <div className={styles.user}>
            <LanguageToggle />
            <ThemeToggle />
            <div className={styles.profile}>
              <Avatar name={name} />
              <span className={styles.name}>{name}</span>
            </div>
            <Button variant="ghost" size="sm" onClick={() => void logout()} aria-label={t('common.signOut')}>
              <LogOut size={17} aria-hidden="true" />
              <span className={styles.signOut}>{t('common.signOut')}</span>
            </Button>
          </div>
        </div>
      </header>
      <main className={styles.main} id="client-content" tabIndex={-1} ref={mainRef}>
        <Suspense fallback={<div className={styles.loading}><Spinner label={t('common.loading')} /></div>}>
            <Outlet />
          </Suspense>
      </main>
      <footer className={styles.footer}>{t('layout.footer')}</footer>
    </div>
  );
}
