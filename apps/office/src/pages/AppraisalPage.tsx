import { ApiError } from '@appraisal/api-client';
import { Callout, Spinner } from '@appraisal/ui';
import { ArrowLeft } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link, useLocation, useParams } from 'react-router-dom';
import { PageHead } from '../components/PageHead';
import { AppraisalDetail } from '../features/appraisals/AppraisalDetail';
import { useAppraisal } from '../features/appraisals/queries';
import styles from './page.module.css';

export function AppraisalPage() {
  const { t } = useTranslation();
  const { id = '' } = useParams();
  const { state } = useLocation() as { state: { listSearch?: string } | null };
  const { data, isPending, isError, error } = useAppraisal(id);

  const notFound = error instanceof ApiError && error.status === 404;

  return (
    <div>
      <Link to={{ pathname: "/appraisals", search: state?.listSearch }} className={styles.back}>
        <ArrowLeft size={14} />
        {t('appraisals.backToList')}
      </Link>

      <PageHead
        title={data ? t('appraisals.reqNo', { id: data.request_id.slice(0, 8) }) : t('appraisals.title')}
      />

      <div className={styles.gap}>
        {isPending ? (
          <div className={styles.center}>
            <Spinner label={t('common.loading')} />
          </div>
        ) : isError ? (
          <Callout tone="danger">{notFound ? t('appraisals.notFound') : t('appraisals.errLoad')}</Callout>
        ) : (
          <AppraisalDetail key={data.id} appraisal={data} />
        )}
      </div>
    </div>
  );
}
