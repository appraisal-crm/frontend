import {
  requestStatusIndex,
  requestStatusOrder,
  type AppraisalRequest,
} from '@appraisal/api-client';
import { Badge, Button, Callout, StageRail } from '@appraisal/ui';
import { useMutation } from '@tanstack/react-query';
import { Download } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { formatDate } from '../../lib/format';
import { useApi } from '../../lib/useApi';
import styles from './RequestCard.module.css';

export function RequestCard({ request }: { request: AppraisalRequest }) {
  const { t } = useTranslation();
  const api = useApi();
  const report = useMutation({
    mutationFn: () => api.downloadReport(request.id),
    onSuccess: ({ url }) => window.location.assign(url),
  });
  const current = requestStatusIndex(request.status);
  const stages = requestStatusOrder.map((key) => ({ key, label: t(`stage.${key}`) }));

  return (
    <article className={styles.card}>
      <div className={styles.object}>
        <time className={styles.meta} dateTime={request.created_at}>{formatDate(request.created_at)}</time>
        <h2 className={styles.title}>{t(`object.${request.object_type ?? 'apartment'}`)}</h2>
        <p className={styles.addr}>{request.address || t('card.noAddress')}</p>
      </div>

      <div className={styles.rail}>
        <span className={styles.progressLabel}>
          {t('card.progress', { current: current + 1, total: stages.length })}
        </span>
        <StageRail stages={stages} current={current} label={t('card.timeline')} />
      </div>

      <div className={styles.status}>
        <Badge>{t(`status.${request.status}`)}</Badge>
        {(request.status === 'report_sent' || request.status === 'closed') && (
          <Button size="sm" variant="secondary" loading={report.isPending} onClick={() => report.mutate()}>
            <Download size={16} aria-hidden="true" />
            {t('card.downloadReport')}
          </Button>
        )}
      </div>

      {report.isError && <div className={styles.error}><Callout tone="danger">{t('card.reportUnavailable')}</Callout></div>}
    </article>
  );
}
