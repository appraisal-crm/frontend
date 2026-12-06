import { useAuth } from '@appraisal/auth';
import { HardHat } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { OFFICE_PAGE_SIZE, usePageNumber } from '../components/Pagination';
import { useInspections } from '../features/inspections/queries';
import { InspectionsTable } from '../features/inspections/InspectionsTable';
import { RecordListPage } from './RecordListPage';

export function InspectionsPage() {
  const { hasRole } = useAuth();
  const { t } = useTranslation();
  const isInspector = hasRole('inspector');
  const canAssign = hasRole('appraiser') || hasRole('admin');
  const { page, setPage } = usePageNumber();
  const query = useInspections(page, OFFICE_PAGE_SIZE);

  return (
    <RecordListPage
      title={t('inspections.title')}
      emptyTitle={t('inspections.empty')}
      emptyDescription={t(isInspector && !canAssign ? 'inspections.emptyInspector' : 'inspections.emptyStaff')}
      errorMessage={t('inspections.errLoad')}
      icon={<HardHat size={22} aria-hidden="true" />}
      page={page}
      setPage={setPage}
      query={query}
      renderRows={(rows) => <InspectionsTable inspections={rows} canAssign={canAssign} isInspector={isInspector} />}
    />
  );
}
