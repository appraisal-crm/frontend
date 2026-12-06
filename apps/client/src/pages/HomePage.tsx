import { Plus } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { RequestList } from '../features/requests/RequestList';
import styles from './HomePage.module.css';

export function HomePage() {
  const { t } = useTranslation();

  return (
    <div className={styles.page}>
      <header className={styles.intro}>
        <div>
          <h1 className={styles.title}>{t('home.title')}</h1>
          <p className={styles.sub}>{t('home.sub')}</p>
        </div>
        <Link to="/new" className={styles.primaryLink}>
          <Plus size={19} aria-hidden="true" />
          {t('home.newRequest')}
        </Link>
      </header>
      <RequestList />
    </div>
  );
}
