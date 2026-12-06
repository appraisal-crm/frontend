import { Button, Callout, EmptyState, Spinner } from '@appraisal/ui';
import { FileText, ListFilter, RotateCw } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { RequestCard } from './RequestCard';
import { useMyRequests } from './queries';
import styles from './RequestList.module.css';

const filters = ['all', 'active', 'closed'] as const;
type Filter = (typeof filters)[number];

export function RequestList() {
  const { t } = useTranslation();
  const [filter, setFilter] = useState<Filter>('all');
  const { data = [], isPending, isError, isFetching, refetch } = useMyRequests();
  const visible = filter === 'all'
    ? data
    : data.filter(({ status }) => (status === 'closed') === (filter === 'closed'));

  if (isPending) {
    return <div className={styles.center}><Spinner label={t('common.loading')} /></div>;
  }

  if (isError && data.length === 0) {
    return (
      <div className={styles.state}>
        <Callout tone="danger">{t('list.errLoad')}</Callout>
        <Button variant="secondary" onClick={() => void refetch()} loading={isFetching}>
          <RotateCw size={16} aria-hidden="true" />{t('common.retry')}
        </Button>
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <EmptyState icon={<FileText size={22} aria-hidden="true" />} title={t('list.emptyTitle')}>
        {t('list.emptyBody')}
      </EmptyState>
    );
  }

  return (
    <section aria-label={t('list.label')}>
      <div className={styles.toolbar}>
        <div className={styles.filters} role="group" aria-label={t('list.filterLabel')}>
          <ListFilter size={17} className={styles.filterIcon} aria-hidden="true" />
          {filters.map((value) => (
            <button type="button" key={value} aria-pressed={filter === value} onClick={() => setFilter(value)}>
              {t(`list.${value}`)}
            </button>
          ))}
        </div>
        <span className={styles.total} role="status">{t('list.count', { count: visible.length })}</span>
      </div>
      {isError && <Callout tone="danger">{t('list.errLoad')}</Callout>}
      {visible.length ? (
        <ul className={styles.list} role="list">
          {visible.map((request) => <li key={request.id}><RequestCard request={request} /></li>)}
        </ul>
      ) : (
        <EmptyState icon={<ListFilter size={22} aria-hidden="true" />} title={t('list.emptyFilter')} />
      )}
    </section>
  );
}
