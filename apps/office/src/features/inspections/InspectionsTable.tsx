import type { Inspection } from '@appraisal/api-client';
import { useTranslation } from 'react-i18next';
import { InspectionRow } from './InspectionRow';
import { RecordsTable } from '../../components/RecordsTable';

export function InspectionsTable({
  inspections,
  canAssign,
  isInspector,
}: {
  inspections: Inspection[];
  canAssign: boolean;
  isInspector: boolean;
}) {
  const { t } = useTranslation();
  return (
    <RecordsTable
      label={t('inspections.title')}
      columns={['inspections.colInspection', 'inspections.colInspector', 'inspections.colStatus', 'common.actions'].map((key) => t(key))}
    >
      {inspections.map((insp) => (
        <InspectionRow key={insp.id} inspection={insp} canAssign={canAssign} isInspector={isInspector} />
      ))}
    </RecordsTable>
  );
}
