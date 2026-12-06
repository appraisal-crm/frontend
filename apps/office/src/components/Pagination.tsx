import { Button } from '@appraisal/ui';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router-dom';
import styles from './Pagination.module.css';

export const OFFICE_PAGE_SIZE = 20;

export function usePageNumber() {
  const [params, setParams] = useSearchParams();
  const value = Number(params.get('page'));
  const page = Number.isSafeInteger(value) && value > 0 ? value : 1;

  function setPage(nextPage: number) {
    const next = new URLSearchParams(params);
    if (nextPage === 1) next.delete('page');
    else next.set('page', String(nextPage));
    setParams(next);
    window.scrollTo(0, 0);
  }

  return { page, setPage };
}

interface Props {
  page: number;
  canGoNext: boolean;
  pending?: boolean;
  onChange: (page: number) => void;
}

export function Pagination({ page, canGoNext, pending, onChange }: Props) {
  const { t } = useTranslation();
  if (page === 1 && !canGoNext) return null;

  return (
    <nav className={styles.pagination} aria-label={t('common.pagination')}>
      <Button size="sm" variant="secondary" disabled={page === 1} onClick={() => onChange(page - 1)}>
        <ArrowLeft size={15} aria-hidden="true" />
        {t('common.previousPage')}
      </Button>
      <span aria-current="page" role="status">{t('common.currentPage', { page })}</span>
      <Button size="sm" variant="secondary" disabled={!canGoNext || pending} onClick={() => onChange(page + 1)}>
        {t('common.nextPage')}
        <ArrowRight size={15} aria-hidden="true" />
      </Button>
    </nav>
  );
}
