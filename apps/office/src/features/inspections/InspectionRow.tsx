import type { Inspection } from '@appraisal/api-client';
import { Badge, Button, Callout, Select } from '@appraisal/ui';
import { Check, UserPlus } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { formatDate } from '../../lib/format';
import { getInspectorName } from '../../lib/inspectors';
import { useAssignInspector, useCompleteInspection, useInspectors } from './queries';
import styles from './InspectionsTable.module.css';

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
  const complete = useCompleteInspection();
  const assign = useAssignInspector();
  const [assigning, setAssigning] = useState(false);
  const [selectedInspector, setSelectedInspector] = useState('');
  const inspectors = useInspectors(canAssign);

  const done = inspection.status === 'completed';

  function submitAssign(e: FormEvent) {
    e.preventDefault();
    if (!inspectors.data?.some(({ id }) => id === selectedInspector)) return;
    assign.mutate(
      { id: inspection.id, inspectorId: selectedInspector },
      { onSuccess: () => setAssigning(false) },
    );
  }

  return (
    <div className={styles.row}>
      <div className={styles.req}>
        <Link to={`/inspections/${inspection.id}`} className={styles.reqLink}>
          <span className={styles.reqId}>{t('inspections.reqNo', { id: inspection.request_id.slice(0, 8) })}</span>
        </Link>
        <span className={styles.date}>{t('inspections.assignedOn', { date: formatDate(inspection.created_at) })}</span>
      </div>

      <div className={styles.assignee}>
        {inspection.inspector_id ? (
          <span className={styles.mono}>{getInspectorName(inspection.inspector_id, inspectors.data)}</span>
        ) : (
          <span className={styles.unassigned}>{t('inspections.unassigned')}</span>
        )}
      </div>

      <div>
        <Badge tone={done ? 'go' : 'warn'}>{t(`inspStatus.${inspection.status}`)}</Badge>
      </div>

      <div className={styles.action}>
        {isInspector && !done && (
          <Button size="sm" loading={complete.isPending} onClick={() => complete.mutate(inspection.id)}>
            <Check size={14} strokeWidth={2.5} />
            {t('inspections.complete')}
          </Button>
        )}
        {canAssign && !done && !assigning && (
          <Button size="sm" variant="secondary" onClick={() => {
            setSelectedInspector(inspection.inspector_id ?? '');
            setAssigning(true);
          }}>
            <UserPlus size={14} strokeWidth={2} />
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
              onChange={(e) => setSelectedInspector(e.target.value)}
              disabled={inspectors.isPending || inspectors.isError}
            >
              <option value="">{t('inspections.selectInspector')}</option>
              {inspectors.data?.map((inspector) => (
                <option key={inspector.id} value={inspector.id}>
                  {inspector.name || inspector.username} (@{inspector.username})
                </option>
              ))}
            </Select>
            <Button
              size="sm"
              type="submit"
              loading={assign.isPending}
              disabled={!inspectors.data?.some(({ id }) => id === selectedInspector)}
            >
              {t('common.ok')}
            </Button>
            <Button size="sm" variant="ghost" type="button" onClick={() => setAssigning(false)}>
              {t('common.cancel')}
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}
