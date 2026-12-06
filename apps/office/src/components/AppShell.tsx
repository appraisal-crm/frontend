import { useAuth } from '@appraisal/auth';
import { Avatar, Button, Spinner } from '@appraisal/ui';
import { LogOut } from 'lucide-react';
import { Suspense, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, NavLink, Outlet, useLocation, useNavigationType } from 'react-router-dom';
import { visibleNav } from '../lib/nav';
import { Brand } from './Brand';
import { LanguageToggle } from './LanguageToggle';
import { ThemeToggle } from './ThemeToggle';
import styles from './AppShell.module.css';

export function AppShell() {
  const { user, roles, logout } = useAuth();
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const navigationType = useNavigationType();
  const mainRef = useRef<HTMLElement>(null);
  const name = user?.profile.name ?? user?.profile.preferred_username ?? t('common.userFallback');
  const nav = visibleNav(roles);

  useEffect(() => {
    if (navigationType !== 'POP') {
      window.scrollTo(0, 0);
      mainRef.current?.focus({ preventScroll: true });
    }
  }, [pathname, navigationType]);

  return (
    <div className={styles.shell}>
      <a className="u-skip" href="#office-content">{t('common.skip')}</a>
      <aside className={styles.sidebar}>
        <Link to="/" className={styles.brand}><Brand /></Link>
        {nav.length > 0 && (
          <nav className={styles.nav} aria-label={t('common.navigation')}>
            {nav.map(({ to, labelKey, icon: Icon }) => (
              <NavLink key={to} to={to} className={({ isActive }) => isActive ? `${styles.link} ${styles.active}` : styles.link}>
                <Icon size={18} aria-hidden="true" />
                <span>{t(labelKey)}</span>
              </NavLink>
            ))}
          </nav>
        )}
      </aside>

      <div className={styles.body}>
        <header className={styles.topbar}>
          <div className={styles.user}>
            <Avatar name={name} />
            <span className={styles.name}>{name}</span>
          </div>
          <div className={styles.controls}>
            <LanguageToggle />
            <ThemeToggle />
            <Button variant="ghost" size="sm" onClick={() => void logout()} aria-label={t('common.signOut')}>
              <LogOut size={17} aria-hidden="true" />
              <span className={styles.signOut}>{t('common.signOut')}</span>
            </Button>
          </div>
        </header>

        <main className={styles.content} id="office-content" tabIndex={-1} ref={mainRef}>
          <Suspense fallback={<div className={styles.loading}><Spinner label={t('common.loading')} /></div>}>
            <Outlet />
          </Suspense>
        </main>
      </div>
    </div>
  );
}
