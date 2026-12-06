import { useState } from 'react';
import { Callout, EmptyState, Spinner } from '@appraisal/ui';
import { Inbox } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { PageHead } from '../components/PageHead';
import { OFFICE_PAGE_SIZE, Pagination } from '../components/Pagination';
import { useRequests } from '../features/requests/queries';
import { RequestsTable } from '../features/requests/RequestsTable';
import styles from './page.module.css';

export function RequestsPage() {
  const { t } = useTranslation();
  const [page, setPage] = useState(1);
  const { data: result, isPending, isError } = useRequests(page, OFFICE_PAGE_SIZE);
  const pageInfo = result && !Array.isArray(result) ? result : undefined;
  const data = (Array.isArray(result) ? result : result?.data) ?? [];

  return (
    <div>
      <PageHead eyebrow={t('requests.eyebrow')} title={t('requests.title')} count={result ? data.length : undefined} />

      {isPending ? (
        <div className={styles.center}>
          <Spinner label={t('common.loading')} />
        </div>
      ) : isError ? (
        <Callout tone="danger">{t('requests.errLoad')}</Callout>
      ) : data.length === 0 ? (
        <EmptyState icon={<Inbox size={20} />} title={t('requests.empty')}>
          {t('requests.emptyBody')}
        </EmptyState>
      ) : (
        <RequestsTable requests={data} />
      )}
      <Pagination page={page} canGoNext={!!pageInfo && data.length === pageInfo.limit} onChange={setPage} />
    </div>
  );
}
