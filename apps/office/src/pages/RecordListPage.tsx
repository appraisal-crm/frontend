import type { ListResponse } from '@appraisal/api-client';
import { Button, Callout, EmptyState, Spinner } from '@appraisal/ui';
import type { UseQueryResult } from '@tanstack/react-query';
import { RotateCw } from 'lucide-react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { PageHead } from '../components/PageHead';
import { Pagination } from '../components/Pagination';
import styles from './page.module.css';

export function RecordListPage<T>({
  title,
  emptyTitle,
  emptyDescription,
  errorMessage,
  icon,
  page,
  setPage,
  query,
  renderRows,
}: {
  title: string;
  emptyTitle: string;
  emptyDescription: string;
  errorMessage: string;
  icon: ReactNode;
  page: number;
  setPage: (page: number) => void;
  query: UseQueryResult<ListResponse<T>>;
  renderRows: (rows: T[]) => ReactNode;
}) {
  const { t } = useTranslation();
  const { data: result, isPending, isError, isFetching, refetch } = query;
  const pageInfo = result && !Array.isArray(result) ? result : undefined;
  const rows = (Array.isArray(result) ? result : pageInfo?.data) ?? [];

  return (
    <div>
      <PageHead title={title} />
      {isError && (
        <div className={styles.retry}>
          <Callout tone="danger">{errorMessage}</Callout>
          <Button size="sm" variant="secondary" onClick={() => void refetch()} loading={isFetching}>
            <RotateCw size={15} aria-hidden="true" />
            {t('common.retry')}
          </Button>
        </div>
      )}
      {isPending ? (
        <div className={styles.center}><Spinner label={t('common.loading')} /></div>
      ) : rows.length ? (
        renderRows(rows)
      ) : !isError && (
        <EmptyState icon={icon} title={page > 1 ? t('common.emptyPage') : emptyTitle}>
          {page === 1 && emptyDescription}
        </EmptyState>
      )}
      <Pagination page={page} canGoNext={!!pageInfo && rows.length === pageInfo.limit} pending={isPending} onChange={setPage} />
    </div>
  );
}
