import {
  type ApartmentAnalogInput,
  type ApartmentCalculationInput,
  type ApartmentCalculationResult,
  type ApartmentCondition,
  type ApartmentFloor,
  type Appraisal,
} from '@appraisal/api-client';
import { Button, Callout, Card, CardHeader, Field, Input, Select, Spinner } from '@appraisal/ui';
import { Check, Dot, Save } from 'lucide-react';
import { useEffect, useId, useMemo, useState, type KeyboardEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { formatMoney } from '../../lib/format';
import { useApartmentFormulaConfig, useCalculateApartment } from '../formulas/queries';
import { useApplyApartmentCalculation } from './queries';
import styles from './ApartmentCalculator.module.css';

const analogTabs = [0, 1, 2, 3];

interface Props {
  appraisal: Appraisal;
}

interface AnalogFormState {
  price_per_sqm: string;
  bargaining_percent: string;
  area: string;
  district: string;
  condition: ApartmentCondition;
  repair_class_id: string;
  floor: ApartmentFloor;
}

export function ApartmentCalculator({ appraisal }: Props) {
  const { t } = useTranslation();
  const { data: config, isLoading: configLoading } = useApartmentFormulaConfig();
  const calcMutation = useCalculateApartment();
  const { mutate: calculate } = calcMutation;
  const applyMutation = useApplyApartmentCalculation(appraisal.id);

  const done = appraisal.status === 'completed';
  const existingCalc = appraisal.calculation_data;

  // Active analog tab (0..3)
  const [activeAnalogTab, setActiveAnalogTab] = useState(0);
  const tabId = useId();
  const [isDirty, setIsDirty] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  // Subject object form state
  const [subjectArea, setSubjectArea] = useState<string>(() =>
    existingCalc?.subject?.area ? String(existingCalc.subject.area) : ''
  );
  const [subjectDistrict, setSubjectDistrict] = useState<string>(() =>
    existingCalc?.subject?.district || ''
  );
  const [subjectCondition, setSubjectCondition] = useState<ApartmentCondition>(() =>
    existingCalc?.subject?.condition || 'good'
  );
  const [subjectRepairClass, setSubjectRepairClass] = useState<string>(() =>
    existingCalc?.subject?.repair_class_id || ''
  );
  const [subjectFloor, setSubjectFloor] = useState<ApartmentFloor>(() =>
    existingCalc?.subject?.floor || 'middle'
  );

  // 4 Analogs form state (initially completely empty if no saved calculation)
  const [analogs, setAnalogs] = useState<AnalogFormState[]>(() => {
    if (existingCalc?.analogs && existingCalc.analogs.length === 4) {
      return existingCalc.analogs.map((a) => ({
        price_per_sqm: a.initial_price ? String(a.initial_price) : '',
        bargaining_percent: a.bargaining_percent != null ? String(a.bargaining_percent) : '0',
        area: a.area ? String(a.area) : '',
        district: a.district || '',
        condition: a.condition || 'good',
        repair_class_id: a.repair_class_id || '',
        floor: a.floor || 'middle',
      }));
    }
    return [
      { price_per_sqm: '', bargaining_percent: '0', area: '', district: '', condition: 'good', repair_class_id: '', floor: 'middle' },
      { price_per_sqm: '', bargaining_percent: '0', area: '', district: '', condition: 'good', repair_class_id: '', floor: 'middle' },
      { price_per_sqm: '', bargaining_percent: '0', area: '', district: '', condition: 'good', repair_class_id: '', floor: 'middle' },
      { price_per_sqm: '', bargaining_percent: '0', area: '', district: '', condition: 'good', repair_class_id: '', floor: 'middle' },
    ];
  });

  const [calcResult, setCalcResult] = useState<ApartmentCalculationResult | null>(existingCalc ?? null);

  // Ensure default dropdown selections when config loads if empty
  useEffect(() => {
    if (!config) return;
    const defaultDist = config.district_prices?.[0]?.name || 'Центральный';
    const defaultRc = config.repair_classes?.[0]?.id || 'class_1';

    if (!subjectDistrict) {
      setSubjectDistrict(defaultDist);
    }
    if (!subjectRepairClass) {
      setSubjectRepairClass(defaultRc);
    }
    setAnalogs((prev) =>
      prev.map((a) => ({
        ...a,
        district: a.district || defaultDist,
        repair_class_id: a.repair_class_id || defaultRc,
      }))
    );
  }, [config, subjectDistrict, subjectRepairClass]);

  // Sync state if appraisal calculation data changes from server
  useEffect(() => {
    if (existingCalc?.subject && existingCalc.analogs?.length === 4 && !isDirty) {
      setSubjectArea(existingCalc.subject.area ? String(existingCalc.subject.area) : '');
      setSubjectDistrict(existingCalc.subject.district);
      setSubjectCondition(existingCalc.subject.condition);
      setSubjectRepairClass(existingCalc.subject.repair_class_id);
      setSubjectFloor(existingCalc.subject.floor);
      setAnalogs(
        existingCalc.analogs.map((a) => ({
          price_per_sqm: a.initial_price ? String(a.initial_price) : '',
          bargaining_percent: a.bargaining_percent != null ? String(a.bargaining_percent) : '0',
          area: a.area ? String(a.area) : '',
          district: a.district || '',
          condition: a.condition || 'good',
          repair_class_id: a.repair_class_id || '',
          floor: a.floor || 'middle',
        }))
      );
      setCalcResult(existingCalc);
    }
  }, [existingCalc, isDirty]);

  const defaultDist = config?.district_prices?.[0]?.name || 'Центральный';
  const defaultRc = config?.repair_classes?.[0]?.id || 'class_1';

  // Parse current inputs
  const parsedSubjectArea = parseFloat(subjectArea) || 0;
  const parsedAnalogs: ApartmentAnalogInput[] = useMemo(
    () =>
      analogs.map((a) => ({
        price_per_sqm: parseFloat(a.price_per_sqm) || 0,
        bargaining_percent: parseFloat(a.bargaining_percent) || 0,
        area: parseFloat(a.area) || 0,
        district: a.district || defaultDist,
        condition: a.condition,
        repair_class_id: a.repair_class_id || defaultRc,
        floor: a.floor,
      })),
    [analogs, defaultDist, defaultRc]
  );

  const isAllFilled = useMemo(
    () =>
      parsedSubjectArea > 0 &&
      parsedAnalogs.length === 4 &&
      parsedAnalogs.every((a) => a.price_per_sqm > 0 && a.area > 0),
    [parsedSubjectArea, parsedAnalogs]
  );

  const currentPayload: ApartmentCalculationInput = useMemo(
    () => ({
      subject: {
        area: parsedSubjectArea,
        district: subjectDistrict || defaultDist,
        condition: subjectCondition,
        repair_class_id: subjectRepairClass || defaultRc,
        floor: subjectFloor,
      },
      analogs: parsedAnalogs,
    }),
    [parsedSubjectArea, subjectDistrict, defaultDist, subjectCondition, subjectRepairClass, defaultRc, subjectFloor, parsedAnalogs]
  );

  // Wait for input to settle and ignore results for a previous set of fields.
  useEffect(() => {
    if (done || !isDirty || !isAllFilled) return;

    let current = true;
    const timer = window.setTimeout(() => {
      calculate(currentPayload, {
        onSuccess: (result) => {
          if (current) setCalcResult(result);
        },
      });
    }, 250);

    return () => {
      current = false;
      window.clearTimeout(timer);
    };
  }, [calculate, currentPayload, done, isAllFilled, isDirty]);

  function handleTabKey(event: KeyboardEvent<HTMLDivElement>) {
    const last = analogTabs.length - 1;
    let next: number;
    switch (event.key) {
      case 'ArrowLeft':
        next = activeAnalogTab === 0 ? last : activeAnalogTab - 1;
        break;
      case 'ArrowRight':
        next = activeAnalogTab === last ? 0 : activeAnalogTab + 1;
        break;
      case 'Home':
        next = 0;
        break;
      case 'End':
        next = last;
        break;
      default:
        return;
    }
    event.preventDefault();
    setActiveAnalogTab(next);
    event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]')[next]?.focus();
  }

  function updateAnalog(index: number, patch: Partial<AnalogFormState>) {
    setIsDirty(true);
    setIsSaved(false);
    setValidationError(null);
    setAnalogs((prev) => prev.map((a, i) => (i === index ? { ...a, ...patch } : a)));
  }

  function handleSaveAndApply() {
    if (!isAllFilled) {
      setValidationError(t('apartmentCalc.validationError'));
      return;
    }
    setValidationError(null);
    setIsSaved(false);
    applyMutation.mutate(currentPayload, {
      onSuccess: () => {
        setIsDirty(false);
        setIsSaved(true);
      },
    });
  }

  if (configLoading) {
    return <Spinner label={t('common.loading')} />;
  }

  const districtOptions = config?.district_prices?.map((d) => d.name) ?? [
    'Центральный',
    'Северный',
    'Южный',
    'Западный',
    'Восточный',
    'Пригород',
  ];

  const repairClasses = config?.repair_classes ?? [
    { id: 'class_1', name: 'Класс 1 (20)', unit_cost: 20 },
    { id: 'class_2', name: 'Класс 2 (15)', unit_cost: 15 },
    { id: 'class_3', name: 'Класс 3 (10)', unit_cost: 10 },
    { id: 'class_4', name: 'Класс 4 (5)', unit_cost: 5 },
    { id: 'class_5', name: 'Класс 5 (1)', unit_cost: 1 },
  ];

  const conditions: { id: ApartmentCondition; labelKey: string }[] = [
    { id: 'excellent', labelKey: 'condition.excellent' },
    { id: 'good', labelKey: 'condition.good' },
    { id: 'satisfactory', labelKey: 'condition.satisfactory' },
    { id: 'unsatisfactory', labelKey: 'condition.unsatisfactory' },
  ];

  const floors: { id: ApartmentFloor; labelKey: string }[] = [
    { id: 'first', labelKey: 'floor.first' },
    { id: 'middle', labelKey: 'floor.middle' },
    { id: 'last', labelKey: 'floor.last' },
  ];

  const activeAnalog = analogs[activeAnalogTab];

  return (
    <Card>
      <CardHeader
        title={t('apartmentCalc.title')}
        action={
          !done ? (
            <div className={styles.actions}>
              {isSaved && !isDirty && (
                <span className={styles.statusSaved}>
                  <Check size={14} />
                  {t('apartmentCalc.appliedOk')}
                </span>
              )}
              {isDirty && (
                <span className={styles.statusDirty}>
                  <Dot size={20} strokeWidth={4} />
                  {t('apartmentCalc.unsaved')}
                </span>
              )}
              <Button
                loading={applyMutation.isPending}
                disabled={!isAllFilled || isSaved && !isDirty}
                onClick={handleSaveAndApply}
              >
                <Save size={14} />
                {t('apartmentCalc.saveAndApplyBtn')}
              </Button>
            </div>
          ) : undefined
        }
      />

      <div className={styles.calculator}>
        <p className={styles.intro}>
          {t('apartmentCalc.intro')}
        </p>

        {validationError && (
          <Callout tone="danger">{validationError}</Callout>
        )}

        {/* 1. Subject Object (ОО) Inputs */}
        <fieldset className={styles.fieldset}>
          <legend className={styles.legend}>
            {t('apartmentCalc.subjectLegend')}
          </legend>

          <div className={styles.gridSubject}>
            <Field label={t('apartmentCalc.area')} htmlFor="oo-area">
              <Input
                id="oo-area"
                className={`${styles.uniformControl} ${styles.monoInput}`}
                type="number"
                step="0.1"
                min="1"
                disabled={done}
                placeholder={t('apartmentCalc.areaPlaceholder')}
                value={subjectArea}
                onChange={(e) => {
                  setIsDirty(true);
                  setIsSaved(false);
                  setSubjectArea(e.target.value);
                }}
              />
            </Field>

            <Field label={t('apartmentCalc.district')} htmlFor="oo-district">
              <Select
                id="oo-district"
                className={styles.uniformControl}
                disabled={done}
                value={subjectDistrict || defaultDist}
                onChange={(e) => {
                  setIsDirty(true);
                  setIsSaved(false);
                  setSubjectDistrict(e.target.value);
                }}
              >
                {districtOptions.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </Select>
            </Field>

            <Field label={t('apartmentCalc.condition')} htmlFor="oo-condition">
              <Select
                id="oo-condition"
                className={styles.uniformControl}
                disabled={done}
                value={subjectCondition}
                onChange={(e) => {
                  setIsDirty(true);
                  setIsSaved(false);
                  setSubjectCondition(e.target.value as ApartmentCondition);
                }}
              >
                {conditions.map((c) => (
                  <option key={c.id} value={c.id}>
                    {t(c.labelKey)}
                  </option>
                ))}
              </Select>
            </Field>

            <Field label={t('apartmentCalc.repairClass')} htmlFor="oo-repair-class">
              <Select
                id="oo-repair-class"
                className={styles.uniformControl}
                disabled={done}
                value={subjectRepairClass || defaultRc}
                onChange={(e) => {
                  setIsDirty(true);
                  setIsSaved(false);
                  setSubjectRepairClass(e.target.value);
                }}
              >
                {repairClasses.map((rc) => (
                  <option key={rc.id} value={rc.id}>
                    {rc.name} ({rc.unit_cost})
                  </option>
                ))}
              </Select>
            </Field>

            <Field label={t('apartmentCalc.floor')} htmlFor="oo-floor">
              <Select
                id="oo-floor"
                className={styles.uniformControl}
                disabled={done}
                value={subjectFloor}
                onChange={(e) => {
                  setIsDirty(true);
                  setIsSaved(false);
                  setSubjectFloor(e.target.value as ApartmentFloor);
                }}
              >
                {floors.map((f) => (
                  <option key={f.id} value={f.id}>
                    {t(f.labelKey)}
                  </option>
                ))}
              </Select>
            </Field>
          </div>
        </fieldset>

        {/* 2. 4 Analogs (ОА 1..4) Inputs */}
        <fieldset className={styles.fieldset}>
          <legend className={styles.legend}>
            {t('apartmentCalc.analogsLegend')}
          </legend>

          <div
            className={styles.analogsTabs}
            role="tablist"
            aria-label={t('apartmentCalc.analogsLegend')}
            onKeyDown={handleTabKey}
          >
            {analogTabs.map((idx) => {
              const a = analogs[idx];
              const isFilled = parseFloat(a?.price_per_sqm || '0') > 0 && parseFloat(a?.area || '0') > 0;
              return (
                <button
                  key={idx}
                  type="button"
                  id={`${tabId}-tab-${idx}`}
                  role="tab"
                  className={styles.tabBtn}
                  aria-selected={activeAnalogTab === idx}
                  aria-controls={`${tabId}-panel-${idx}`}
                  tabIndex={activeAnalogTab === idx ? 0 : -1}
                  onClick={(event) => {
                    setActiveAnalogTab(idx);
                    event.currentTarget.scrollIntoView({ block: 'nearest', inline: 'nearest' });
                  }}
                >
                  <span>{t('apartmentCalc.analogTab', { num: idx + 1 })}</span>
                  {isFilled && a ? (
                    <span className={styles.tabBadgeFilled}>
                      {formatMoney(parseFloat(a.price_per_sqm).toFixed(0))}
                    </span>
                  ) : (
                    <span className={styles.tabBadgeEmpty}>
                      {t('apartmentCalc.notFilled')}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {analogTabs.map((idx) => (
            <div
              key={idx}
              id={`${tabId}-panel-${idx}`}
              role="tabpanel"
              aria-labelledby={`${tabId}-tab-${idx}`}
              hidden={activeAnalogTab !== idx}
            >
              {activeAnalogTab === idx && activeAnalog && <div className={styles.gridAnalog}>
              {/* Row 1: Price, Bargaining, Area, District */}
              <div className={styles.gridAnalogRow1}>
                <Field label={t('apartmentCalc.pricePerSqM')} htmlFor={`oa-${activeAnalogTab}-price`}>
                  <Input
                    id={`oa-${activeAnalogTab}-price`}
                    className={`${styles.uniformControl} ${styles.monoInput}`}
                    type="number"
                    step="500"
                    min="0"
                    disabled={done}
                    placeholder={t('apartmentCalc.pricePlaceholder')}
                    value={activeAnalog.price_per_sqm}
                    onChange={(e) => updateAnalog(activeAnalogTab, { price_per_sqm: e.target.value })}
                  />
                </Field>

                <Field label={t('apartmentCalc.bargaining')} htmlFor={`oa-${activeAnalogTab}-bargaining`}>
                  <Input
                    id={`oa-${activeAnalogTab}-bargaining`}
                    className={`${styles.uniformControl} ${styles.monoInput}`}
                    type="number"
                    step="0.5"
                    min="0"
                    max="10"
                    disabled={done}
                    placeholder={t('apartmentCalc.bargainingPlaceholder')}
                    value={activeAnalog.bargaining_percent}
                    onChange={(e) => updateAnalog(activeAnalogTab, { bargaining_percent: e.target.value })}
                  />
                </Field>

                <Field label={t('apartmentCalc.area')} htmlFor={`oa-${activeAnalogTab}-area`}>
                  <Input
                    id={`oa-${activeAnalogTab}-area`}
                    className={`${styles.uniformControl} ${styles.monoInput}`}
                    type="number"
                    step="0.1"
                    min="1"
                    disabled={done}
                    placeholder={t('apartmentCalc.areaPlaceholder')}
                    value={activeAnalog.area}
                    onChange={(e) => updateAnalog(activeAnalogTab, { area: e.target.value })}
                  />
                </Field>

                <Field label={t('apartmentCalc.district')} htmlFor={`oa-${activeAnalogTab}-district`}>
                  <Select
                    id={`oa-${activeAnalogTab}-district`}
                    className={styles.uniformControl}
                    disabled={done}
                    value={activeAnalog.district || defaultDist}
                    onChange={(e) => updateAnalog(activeAnalogTab, { district: e.target.value })}
                  >
                    {districtOptions.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </Select>
                </Field>
              </div>

              {/* Row 2: Condition, Repair Class, Floor */}
              <div className={styles.gridAnalogRow2}>
                <Field label={t('apartmentCalc.condition')} htmlFor={`oa-${activeAnalogTab}-condition`}>
                  <Select
                    id={`oa-${activeAnalogTab}-condition`}
                    className={styles.uniformControl}
                    disabled={done}
                    value={activeAnalog.condition}
                    onChange={(e) =>
                      updateAnalog(activeAnalogTab, { condition: e.target.value as ApartmentCondition })
                    }
                  >
                    {conditions.map((c) => (
                      <option key={c.id} value={c.id}>
                        {t(c.labelKey)}
                      </option>
                    ))}
                  </Select>
                </Field>

                <Field label={t('apartmentCalc.repairClass')} htmlFor={`oa-${activeAnalogTab}-repair-class`}>
                  <Select
                    id={`oa-${activeAnalogTab}-repair-class`}
                    className={styles.uniformControl}
                    disabled={done}
                    value={activeAnalog.repair_class_id || defaultRc}
                    onChange={(e) => updateAnalog(activeAnalogTab, { repair_class_id: e.target.value })}
                  >
                    {repairClasses.map((rc) => (
                      <option key={rc.id} value={rc.id}>
                        {rc.name} ({rc.unit_cost})
                      </option>
                    ))}
                  </Select>
                </Field>

                <Field label={t('apartmentCalc.floor')} htmlFor={`oa-${activeAnalogTab}-floor`}>
                  <Select
                    id={`oa-${activeAnalogTab}-floor`}
                    className={styles.uniformControl}
                    disabled={done}
                    value={activeAnalog.floor}
                    onChange={(e) =>
                      updateAnalog(activeAnalogTab, { floor: e.target.value as ApartmentFloor })
                    }
                  >
                    {floors.map((f) => (
                      <option key={f.id} value={f.id}>
                        {t(f.labelKey)}
                      </option>
                    ))}
                  </Select>
                </Field>
              </div>
              </div>}
            </div>
          ))}
        </fieldset>

        {/* 3. Detailed Step-by-Step Breakdown Table */}
        {calcResult && isAllFilled ? (
          <div className={styles.tableWrapper} role="region" aria-label={t('apartmentCalc.breakdown')} tabIndex={0}>
            <table className={styles.resultTable}>
              <thead>
                <tr>
                  <th className={styles.stepCol}>{t('apartmentCalc.tableStepCol')}</th>
                  <th>{t('apartmentCalc.subjectCol')}</th>
                  <th>{t('apartmentCalc.analogCol', { num: 1 })}</th>
                  <th>{t('apartmentCalc.analogCol', { num: 2 })}</th>
                  <th>{t('apartmentCalc.analogCol', { num: 3 })}</th>
                  <th>{t('apartmentCalc.analogCol', { num: 4 })}</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row" className={styles.stepCol}>{t('apartmentCalc.rowInitialPrice')}</th>
                  <td>—</td>
                  {calcResult.analogs.map((a) => (
                    <td key={a.index}>{formatMoney(a.initial_price.toFixed(0))}</td>
                  ))}
                </tr>

                <tr>
                  <th scope="row" className={styles.stepCol}>1. {t('apartmentCalc.rowBargaining')}</th>
                  <td>—</td>
                  {calcResult.analogs.map((a) => (
                    <td key={a.index}>
                      <span>{formatMoney(a.price_after_bargaining.toFixed(0))}</span>
                      <div style={{ color: 'var(--ink-muted)', fontSize: '10px' }}>
                        {a.bargaining_percent}%
                      </div>
                    </td>
                  ))}
                </tr>

                <tr>
                  <th scope="row" className={styles.stepCol}>2. {t('apartmentCalc.rowLocation')}</th>
                  <td>{subjectDistrict || defaultDist}</td>
                  {calcResult.analogs.map((a, i) => (
                    <td key={a.index}>
                      <span>{formatMoney(a.price_after_location.toFixed(0))}</span>
                      <div style={{ color: 'var(--ink-muted)', fontSize: '10px' }}>
                        {analogs[i]?.district || defaultDist}
                      </div>
                    </td>
                  ))}
                </tr>

                <tr>
                  <th scope="row" className={styles.stepCol}>3. {t('apartmentCalc.rowArea')}</th>
                  <td>{subjectArea} м²</td>
                  {calcResult.analogs.map((a, i) => (
                    <td key={a.index}>
                      <span>{formatMoney(a.price_after_area.toFixed(0))}</span>
                      <div style={{ color: 'var(--ink-muted)', fontSize: '10px' }}>
                        {analogs[i]?.area || 0} м²
                      </div>
                    </td>
                  ))}
                </tr>

                <tr>
                  <th scope="row" className={styles.stepCol}>4. {t('apartmentCalc.rowRepair')}</th>
                  <td>{t(`condition.${subjectCondition}`)}</td>
                  {calcResult.analogs.map((a, i) => (
                    <td key={a.index}>
                      <span>{formatMoney(a.price_after_repair.toFixed(0))}</span>
                      <div style={{ color: 'var(--ink-muted)', fontSize: '10px' }}>
                        {analogs[i] ? t(`condition.${analogs[i].condition}`) : '—'}
                      </div>
                    </td>
                  ))}
                </tr>

                <tr>
                  <th scope="row" className={styles.stepCol}>5. {t('apartmentCalc.rowFloor')}</th>
                  <td>{t(`floor.${subjectFloor}`)}</td>
                  {calcResult.analogs.map((a, i) => (
                    <td key={a.index}>
                      <strong>{formatMoney(a.price_after_floor.toFixed(0))}</strong>
                      <div style={{ color: 'var(--ink-muted)', fontSize: '10px' }}>
                        {analogs[i] ? t(`floor.${analogs[i].floor}`) : '—'}
                      </div>
                    </td>
                  ))}
                </tr>

                <tr className={styles.subRow}>
                  <th scope="row" className={styles.stepCol}>6. {t('apartmentCalc.rowSumM')}</th>
                  <td>—</td>
                  {calcResult.analogs.map((a) => (
                    <td key={a.index}>{a.total_abs_adjustment.toFixed(2)}%</td>
                  ))}
                </tr>

                <tr className={styles.subRow}>
                  <th scope="row" className={styles.stepCol}>7. {t('apartmentCalc.rowWeight')}</th>
                  <td>—</td>
                  {calcResult.analogs.map((a) => (
                    <td key={a.index}>
                      <strong>{(a.weight * 100).toFixed(1)}%</strong>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        ) : (
          <div className={styles.notReadyNote}>
            {t('apartmentCalc.validationError')}
          </div>
        )}

        {/* 4. Summary & Action */}
        {calcResult && isAllFilled && (
          <div className={styles.summaryBanner}>
            <div className={styles.summaryItem}>
              <span className={styles.summaryLabel}>{t('apartmentCalc.weightedPriceLabel')}</span>
              <span className={styles.summaryValue}>
                {formatMoney(calcResult.weighted_price_per_sqm.toFixed(0))} / м²
              </span>
            </div>

            <div className={styles.summaryItem}>
              <span className={styles.summaryLabel}>{t('apartmentCalc.totalValueLabel')}</span>
              <span className={styles.summaryValueTotal}>
                {formatMoney(calcResult.total_market_value.toFixed(0))}
              </span>
            </div>

            {!done && (
              <div className={styles.actions}>
                <Button
                  loading={applyMutation.isPending}
                  onClick={handleSaveAndApply}
                >
                  <Save size={14} />
                  {t('apartmentCalc.saveAndApplyBtn')}
                </Button>
                {isSaved && !isDirty && !applyMutation.isPending && (
                  <span className={styles.statusSaved}>
                    <Check size={14} />
                    {t('apartmentCalc.appliedOk')}
                  </span>
                )}
              </div>
            )}
          </div>
        )}

        {isAllFilled && calcMutation.isError && <Callout tone="danger">{t('apartmentCalc.previewError')}</Callout>}

        {applyMutation.isError && (
          <Callout tone="danger">{t('appraisals.saveErr')}</Callout>
        )}
      </div>
    </Card>
  );
}
