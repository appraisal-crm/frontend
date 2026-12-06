import { useState } from 'react';
import { Callout, EmptyState, Spinner } from '@appraisal/ui';
import { Scale } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { PageHead } from '../components/PageHead';
import { OFFICE_PAGE_SIZE, Pagination } from '../components/Pagination';
import { AppraisalsTable } from '../features/appraisals/AppraisalsTable';
import { useAppraisals } from '../features/appraisals/queries';
import styles from './page.module.css';

export function AppraisalsPage() {
  const { t } = useTranslation();
  const [page, setPage] = useState(1);
  const { data: result, isPending, isError } = useAppraisals(page, OFFICE_PAGE_SIZE);
  const pageInfo = result && !Array.isArray(result) ? result : undefined;
  const data = (Array.isArray(result) ? result : result?.data) ?? [];

  return (
    <div>
      <PageHead eyebrow={t('appraisals.eyebrow')} title={t('appraisals.title')} count={result ? data.length : undefined} />

      <div className={styles.gap}>
        {isPending ? (
          <div className={styles.center}>
            <Spinner label={t('common.loading')} />
          </div>
        ) : isError ? (
          <Callout tone="danger">{t('appraisals.errLoad')}</Callout>
        ) : data.length === 0 ? (
          <EmptyState icon={<Scale size={20} />} title={t('appraisals.empty')}>
            {t('appraisals.emptyHint')}
          </EmptyState>
        ) : (
          <AppraisalsTable appraisals={data} />
        )}
      </div>
      <Pagination page={page} canGoNext={!!pageInfo && data.length === pageInfo.limit} onChange={setPage} />
    </div>
  );
}
