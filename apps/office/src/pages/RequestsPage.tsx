import { ClipboardList } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { OFFICE_PAGE_SIZE, usePageNumber } from '../components/Pagination';
import { useRequests } from '../features/requests/queries';
import { RequestsTable } from '../features/requests/RequestsTable';
import { RecordListPage } from './RecordListPage';

export function RequestsPage() {
  const { t } = useTranslation();
  const { page, setPage } = usePageNumber();
  const query = useRequests(page, OFFICE_PAGE_SIZE);

  return (
    <RecordListPage
      title={t('requests.title')}
      emptyTitle={t('requests.empty')}
      emptyDescription={t('requests.emptyBody')}
      errorMessage={t('requests.errLoad')}
      icon={<ClipboardList size={22} aria-hidden="true" />}
      page={page}
      setPage={setPage}
      query={query}
      renderRows={(rows) => <RequestsTable requests={rows} />}
    />
  );
}
