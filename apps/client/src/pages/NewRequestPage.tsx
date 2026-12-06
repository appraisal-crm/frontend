import { Card } from '@appraisal/ui';
import { ArrowLeft } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { NewRequestForm } from '../features/requests/NewRequestForm';
import styles from './HomePage.module.css';

export function NewRequestPage() {
  const { t } = useTranslation();

  return (
    <div className={styles.formPage}>
      <Link to="/" className={styles.back}>
        <ArrowLeft size={17} aria-hidden="true" />
        {t('home.back')}
      </Link>
      <header className={styles.formIntro}>
        <h1 className={styles.title}>{t('home.newRequest')}</h1>
        <p className={styles.sub}>{t('form.intro')}</p>
      </header>
      <Card>
        <NewRequestForm />
      </Card>
    </div>
  );
}
