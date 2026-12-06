import type { Inspection } from '@appraisal/api-client';
import { Badge, Button, Callout, Select } from '@appraisal/ui';
import { Check, UserPlus } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useLocation } from 'react-router-dom';
import { RecordCell } from '../../components/RecordsTable';
import styles from '../../components/RecordDetails.module.css';
import { formatDate } from '../../lib/format';
import { getInspectorName } from '../../lib/inspectors';
import { useAssignInspector, useCompleteInspection, useInspectors } from './queries';

export function InspectionRow({
  inspection,
  canAssign,
  isInspector,
}: {
  inspection: Inspection;
  canAssign: boolean;
  isInspector: boolean;
}) {
  const { t } = useTranslation();
  const { search } = useLocation();
  const complete = useCompleteInspection();
  const assign = useAssignInspector();
  const [assigning, setAssigning] = useState(false);
  const [selectedInspector, setSelectedInspector] = useState('');
  const inspectors = useInspectors(canAssign);
  const done = inspection.status === 'completed';
  const canSubmit = inspectors.data?.some(({ id }) => id === selectedInspector);

  function submitAssign(event: FormEvent) {
    event.preventDefault();
    if (!canSubmit) return;
    assign.mutate(
      { id: inspection.id, inspectorId: selectedInspector },
      { onSuccess: () => setAssigning(false) },
    );
  }

  return (
    <tr role="row">
      <RecordCell kind="subject">
        <div className={styles.subject}>
          <Link to={`/inspections/${inspection.id}`} state={{ listSearch: search }} className={styles.title}>
            {t('inspections.reqNo', { id: inspection.request_id.slice(0, 8) })}
          </Link>
          <span className={styles.meta}>{t('inspections.assignedOn', { date: formatDate(inspection.created_at) })}</span>
        </div>
      </RecordCell>
      <RecordCell label={t('inspections.colInspector')}>
        <span className={styles.secondary}>
          {inspection.inspector_id
            ? getInspectorName(inspection.inspector_id, inspectors.data)
            : t('inspections.unassigned')}
        </span>
      </RecordCell>
      <RecordCell kind="status" label={t('inspections.colStatus')}>
        <Badge>{t(`inspStatus.${inspection.status}`)}</Badge>
      </RecordCell>
      <RecordCell kind="action">
        {((isInspector || canAssign) && !done) && (
          <div className={styles.actions}>
            {isInspector && (
              <Button size="sm" loading={complete.isPending} onClick={() => complete.mutate(inspection.id)}>
                <Check size={15} aria-hidden="true" />
                {t('inspections.complete')}
              </Button>
            )}
            {complete.isError && <Callout tone="danger">{t('inspections.completeError')}</Callout>}
            {canAssign && !assigning && (
              <Button size="sm" variant="secondary" onClick={() => {
                setSelectedInspector(inspection.inspector_id ?? '');
                assign.reset();
                setAssigning(true);
              }}>
                <UserPlus size={15} aria-hidden="true" />
                {t(inspection.inspector_id ? 'inspections.reassign' : 'inspections.assign')}
              </Button>
            )}
            {canAssign && assigning && (
              <form className={styles.assignForm} onSubmit={submitAssign}>
                {inspectors.isError && <Callout tone="danger">{t('inspections.directoryError')}</Callout>}
                {assign.isError && <Callout tone="danger">{t('inspections.assignError')}</Callout>}
                <Select
                  autoFocus
                  aria-label={t('inspections.selectInspector')}
                  value={selectedInspector}
                  onChange={(event) => setSelectedInspector(event.target.value)}
                  disabled={inspectors.isPending || inspectors.isError || assign.isPending}
                  required
                >
                  <option value="">{t('inspections.selectInspector')}</option>
                  {inspectors.data?.map((inspector) => (
                    <option key={inspector.id} value={inspector.id}>
                      {inspector.name || inspector.username} (@{inspector.username})
                    </option>
                  ))}
                </Select>
                <div className={styles.assignButtons}>
                  <Button size="sm" type="submit" loading={assign.isPending} disabled={!canSubmit}>
                    {t('common.ok')}
                  </Button>
                  <Button size="sm" variant="ghost" disabled={assign.isPending} onClick={() => setAssigning(false)}>
                    {t('common.cancel')}
                  </Button>
                </div>
              </form>
            )}
          </div>
        )}
      </RecordCell>
    </tr>
  );
}
