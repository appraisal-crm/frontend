import { useState } from 'react';
import { useAuth } from '@appraisal/auth';
import { Callout, EmptyState, Spinner } from '@appraisal/ui';
import { HardHat } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { PageHead } from '../components/PageHead';
import { OFFICE_PAGE_SIZE, Pagination } from '../components/Pagination';
import { useInspections } from '../features/inspections/queries';
import { InspectionsTable } from '../features/inspections/InspectionsTable';
import styles from './page.module.css';

export function InspectionsPage() {
  const { hasRole } = useAuth();
  const { t } = useTranslation();
  const isInspector = hasRole('inspector');
  const canAssign = hasRole('appraiser') || hasRole('admin');
  const [page, setPage] = useState(1);
  const { data: result, isPending, isError } = useInspections(page, OFFICE_PAGE_SIZE);
  const pageInfo = result && !Array.isArray(result) ? result : undefined;
  const data = (Array.isArray(result) ? result : result?.data) ?? [];

  return (
    <div>
      <PageHead
        eyebrow={isInspector && !canAssign ? t('inspections.eyebrowInspector') : t('inspections.eyebrow')}
        title={t('inspections.title')}
        count={result ? data.length : undefined}
      />

      {canAssign && <Callout tone="info">{t('inspections.assignHint')}</Callout>}

      <div className={styles.gap}>
        {isPending ? (
          <div className={styles.center}>
            <Spinner label={t('common.loading')} />
          </div>
        ) : isError ? (
          <Callout tone="danger">{t('inspections.errLoad')}</Callout>
        ) : data.length === 0 ? (
          <EmptyState icon={<HardHat size={20} />} title={t('inspections.empty')}>
            {isInspector ? t('inspections.emptyInspector') : t('inspections.emptyStaff')}
          </EmptyState>
        ) : (
          <InspectionsTable inspections={data} canAssign={canAssign} isInspector={isInspector} />
        )}
      </div>
      <Pagination page={page} canGoNext={!!pageInfo && data.length === pageInfo.limit} onChange={setPage} />
    </div>
  );
}
