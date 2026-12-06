import type { Appraisal } from '@appraisal/api-client';
import { useAuth } from '@appraisal/auth';
import { Badge, Button, Callout } from '@appraisal/ui';
import { Hand } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link, useLocation } from 'react-router-dom';
import { RecordCell } from '../../components/RecordsTable';
import styles from '../../components/RecordDetails.module.css';
import { formatDate, formatMoney } from '../../lib/format';
import { useTakeAppraisal } from './queries';

export function AppraisalRow({ appraisal }: { appraisal: Appraisal }) {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { search } = useLocation();
  const take = useTakeAppraisal();
  const done = appraisal.status === 'completed';
  const myId = user?.profile.sub;

  return (
    <tr role="row">
      <RecordCell kind="subject">
        <div className={styles.subject}>
          <Link to={`/appraisals/${appraisal.id}`} state={{ listSearch: search }} className={styles.title}>
            {t('appraisals.reqNo', { id: appraisal.request_id.slice(0, 8) })}
          </Link>
          <span className={styles.meta}>{t('appraisals.createdOn', { date: formatDate(appraisal.created_at) })}</span>
        </div>
      </RecordCell>
      <RecordCell label={t('appraisals.colValue')}>
        <span className={appraisal.market_value ? styles.value : styles.secondary}>
          {formatMoney(appraisal.market_value)}
        </span>
      </RecordCell>
      <RecordCell kind="status" label={t('appraisals.colStatus')}>
        <Badge>{t(`apprStatus.${appraisal.status}`)}</Badge>
      </RecordCell>
      <RecordCell kind="action">
        {!done && !appraisal.appraiser_id && myId && (
          <div className={styles.actions}>
            <Button
              size="sm"
              variant="secondary"
              loading={take.isPending}
              onClick={() => take.mutate({ id: appraisal.id, appraiserId: myId })}
            >
              <Hand size={15} aria-hidden="true" />
              {t('appraisals.take')}
            </Button>
            {take.isError && <Callout tone="danger">{t('appraisals.takeError')}</Callout>}
          </div>
        )}
      </RecordCell>
    </tr>
  );
}
