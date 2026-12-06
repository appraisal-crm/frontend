import {
  nextManualRequestStatus,
  requestStatusIndex,
  type AppraisalRequest,
} from '@appraisal/api-client';
import { useAuth } from '@appraisal/auth';
import { Badge, Button, Callout } from '@appraisal/ui';
import { ArrowRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { RecordsTable, RecordCell } from '../../components/RecordsTable';
import styles from '../../components/RecordDetails.module.css';
import { formatDate } from '../../lib/format';
import { AppraisalLink } from '../appraisals/AppraisalLink';
import { RequestReference } from './RequestReference';
import { useAdvanceStatus } from './queries';

export function RequestsTable({ requests }: { requests: AppraisalRequest[] }) {
  const { t } = useTranslation();
  const advance = useAdvanceStatus();
  const { hasRole } = useAuth();
  const statusLabel = t('requests.colStatus');
  const columns = [t('requests.colObject'), statusLabel, t('common.actions')];

  return (
    <>
      {advance.isError && <Callout tone="danger">{t('requests.statusError')}</Callout>}
      <RecordsTable label={t('requests.title')} columns={columns}>
        {requests.map((request) => {
          const next = nextManualRequestStatus(request.status);
          const pending = advance.isPending && advance.variables?.id === request.id;
          const current = requestStatusIndex(request.status);

          return (
            <tr key={request.id} role="row">
              <RecordCell kind="subject">
                <div className={styles.subject}>
                  <div className={styles.subjectHeading}>
                    <span className={styles.title}>{t(`object.${request.object_type ?? 'apartment'}`)}</span>
                    <RequestReference value={request.id} label={t('requests.requestId')} />
                  </div>
                  <span className={styles.address}>{request.address || t('requests.noAddress')}</span>
                  <span className={styles.meta}>{formatDate(request.created_at)}</span>
                  <AppraisalLink requestId={request.id} enabled={current >= requestStatusIndex('appraisal')} />
                </div>
              </RecordCell>
              <RecordCell kind="status" label={statusLabel}>
                <Badge>{t(`status.${request.status}`)}</Badge>
              </RecordCell>
              <RecordCell kind="action">
                {next && hasRole('appraiser') && (
                  <Button size="sm" variant="secondary" loading={pending} onClick={() => advance.mutate(request)}>
                    {t(`requests.advance.${next}`, { defaultValue: t(`status.${next}`) })}
                    <ArrowRight size={15} aria-hidden="true" />
                  </Button>
                )}
              </RecordCell>
            </tr>
          );
        })}
      </RecordsTable>
    </>
  );
}
