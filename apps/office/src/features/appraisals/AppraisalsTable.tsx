import type { Appraisal } from '@appraisal/api-client';
import { useTranslation } from 'react-i18next';
import { AppraisalRow } from './AppraisalRow';
import { RecordsTable } from '../../components/RecordsTable';

export function AppraisalsTable({ appraisals }: { appraisals: Appraisal[] }) {
  const { t } = useTranslation();
  return (
    <RecordsTable
      label={t('appraisals.title')}
      columns={['appraisals.colAppraisal', 'appraisals.colValue', 'appraisals.colStatus', 'common.actions'].map((key) => t(key))}
    >
      {appraisals.map((a) => (
        <AppraisalRow key={a.id} appraisal={a} />
      ))}
    </RecordsTable>
  );
}
