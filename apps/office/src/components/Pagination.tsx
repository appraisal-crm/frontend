import { Button } from '@appraisal/ui';
import { useTranslation } from 'react-i18next';
import styles from './Pagination.module.css';

export const OFFICE_PAGE_SIZE = 20;

interface Props {
  page: number;
  canGoNext: boolean;
  onChange: (page: number) => void;
}

export function Pagination({ page, canGoNext, onChange }: Props) {
  const { t } = useTranslation();
  if (page === 1 && !canGoNext) return null;

  return (
    <nav className={styles.pagination} aria-label={t('common.pagination')}>
      <Button size="sm" variant="secondary" disabled={page === 1} onClick={() => onChange(page - 1)}>
        {t('common.previousPage')}
      </Button>
      <span aria-current="page">{t('common.currentPage', { page })}</span>
      <Button size="sm" variant="secondary" disabled={!canGoNext} onClick={() => onChange(page + 1)}>
        {t('common.nextPage')}
      </Button>
    </nav>
  );
}
