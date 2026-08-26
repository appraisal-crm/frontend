import { ApiError, type Appraisal } from '@appraisal/api-client';
import { Badge, Button, Callout, Card, CardHeader, Field, Input, Textarea } from '@appraisal/ui';
import { Check, FileText } from 'lucide-react';
import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { formatDate, formatMoney } from '../../lib/format';
import { ApartmentCalculator } from './ApartmentCalculator';
import {
  useCompleteAppraisal,
  useUpdateAppraisal,
  useUploadReport,
} from './queries';
import styles from './AppraisalDetail.module.css';

export function AppraisalDetail({ appraisal }: { appraisal: Appraisal }) {
  const { t } = useTranslation();

  const update = useUpdateAppraisal(appraisal.id);
  const complete = useCompleteAppraisal();
  const uploadReport = useUploadReport(appraisal.id);

  const [notes, setNotes] = useState(appraisal.notes ?? '');
  const [marketValue, setMarketValue] = useState(appraisal.market_value ?? '');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (appraisal.market_value != null) {
      setMarketValue(appraisal.market_value);
    }
  }, [appraisal.market_value]);

  const [reportUploaded, setReportUploaded] = useState<boolean | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const done = appraisal.status === 'completed';

  function save() {
    setSaved(false);
    update.mutate(
      { notes, ...(marketValue.trim() ? { market_value: marketValue.trim() } : {}) },
      { onSuccess: () => setSaved(true) },
    );
  }

  function onReportPicked(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setReportUploaded(null);
    uploadReport.mutate(file, {
      onSuccess: (res) => {
        setReportUploaded(res.uploaded);
        if (fileRef.current) fileRef.current.value = '';
      },
    });
  }

  const frozen = (err: unknown) => err instanceof ApiError && err.status === 409;
  const updateConflict = (err: unknown) => err instanceof ApiError && err.status === 409;

  const saveError = update.isError
    ? updateConflict(update.error)
      ? t('appraisals.saveConflict')
      : frozen(update.error)
        ? t('appraisals.frozen')
        : t('appraisals.saveErr')
    : null;

  const completeError = complete.isError
    ? frozen(complete.error)
      ? t('appraisals.frozen')
      : t('appraisals.saveErr')
    : null;

  return (
    <div className={styles.detail}>
      <div className={styles.meta}>
        <Badge tone={done ? 'go' : 'warn'}>{t(`apprStatus.${appraisal.status}`)}</Badge>
        <span>{t('appraisals.createdOn', { date: formatDate(appraisal.created_at) })}</span>

        {!done && (
          <Button
            size="sm"
            variant="primary"
            loading={complete.isPending}
            onClick={() => complete.mutate(appraisal.id)}
            className={styles.completeBtn}
          >
            <Check size={14} strokeWidth={2.5} />
            {t('appraisals.complete')}
          </Button>
        )}
      </div>
      {completeError && <Callout tone="danger">{completeError}</Callout>}

      <Card>
        <CardHeader title={t('appraisals.dataTitle')} />
        <div className={styles.form}>
          <Field label={t('appraisals.notes')} htmlFor="appr-notes">
            <Textarea
              id="appr-notes"
              rows={4}
              value={notes}
              disabled={done}
              placeholder={t('appraisals.notesPlaceholder')}
              onChange={(e) => setNotes(e.target.value)}
            />
          </Field>

          <Field label={t('appraisals.marketValue')} htmlFor="appr-value">
            <Input
              id="appr-value"
              className={styles.valueInput}
              value={marketValue ? formatMoney(marketValue) : ''}
              disabled={done}
              inputMode="decimal"
              placeholder={t('appraisals.marketValuePlaceholder')}
              onChange={(e) => setMarketValue(e.target.value)}
            />
          </Field>

          {!done && (
            <div className={styles.saveRow}>
              <Button loading={update.isPending} onClick={save}>
                {t('appraisals.save')}
              </Button>
              {saved && !update.isPending && <span className={styles.savedNote}>{t('appraisals.saveOk')}</span>}
            </div>
          )}
          {saveError && <Callout tone="danger">{saveError}</Callout>}
        </div>
      </Card>

      {/* Apartment appraisal calculator with interactive 4 analogs & live breakdown */}
      <ApartmentCalculator appraisal={appraisal} />

      <Card>
        <CardHeader title={t('appraisals.report')} />
        <div className={styles.form}>
          <Callout tone="info">{t('appraisals.reportNote')}</Callout>
          {appraisal.report_s3_key && (
            <div className={styles.reportRow}>
              <FileText size={14} />
              <code className={styles.mono}>{appraisal.report_s3_key.split('/').pop()}</code>
              {reportUploaded != null && (
                <span className={reportUploaded ? styles.reportOk : styles.reportStub}>
                  {reportUploaded ? t('appraisals.reportUploaded') : t('appraisals.reportStub')}
                </span>
              )}
            </div>
          )}
          {!done && (
            <div>
              <input
                ref={fileRef}
                type="file"
                accept=".pdf,.doc,.docx"
                hidden
                onChange={onReportPicked}
              />
              <Button
                size="sm"
                variant="secondary"
                loading={uploadReport.isPending}
                onClick={() => fileRef.current?.click()}
              >
                <FileText size={14} />
                {appraisal.report_s3_key ? t('appraisals.reportReplace') : t('appraisals.reportUpload')}
              </Button>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
