import { Scale } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { OFFICE_PAGE_SIZE, usePageNumber } from '../components/Pagination';
import { AppraisalsTable } from '../features/appraisals/AppraisalsTable';
import { useAppraisals } from '../features/appraisals/queries';
import { RecordListPage } from './RecordListPage';

export function AppraisalsPage() {
  const { t } = useTranslation();
  const { page, setPage } = usePageNumber();
  const query = useAppraisals(page, OFFICE_PAGE_SIZE);

  return (
    <RecordListPage
      title={t('appraisals.title')}
      emptyTitle={t('appraisals.empty')}
      emptyDescription={t('appraisals.emptyHint')}
      errorMessage={t('appraisals.errLoad')}
      icon={<Scale size={22} aria-hidden="true" />}
      page={page}
      setPage={setPage}
      query={query}
      renderRows={(rows) => <AppraisalsTable appraisals={rows} />}
    />
  );
}
