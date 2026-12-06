import {
  type ApartmentCondition,
  type ApartmentFloor,
  type ApartmentFormulaConfig,
  type DistrictPrice,
  type RepairClass,
} from '@appraisal/api-client';
import { Button, Callout, Card, CardHeader, Input, Select, Spinner } from '@appraisal/ui';
import { Check, GripVertical, Plus, Save, Trash2 } from 'lucide-react';
import { useState, type DragEvent } from 'react';
import { useTranslation } from 'react-i18next';
import {
  useApartmentFormulaConfig,
  useUpdateApartmentFormulaConfig,
} from './queries';
import styles from './FormulasEditor.module.css';

function moveRow<T>(rows: T[], from: number, to: number) {
  const next = [...rows];
  const [row] = next.splice(from, 1);
  if (!row) return rows;
  next.splice(to, 0, row);
  return next;
}

function RowPosition({
  index,
  count,
  label,
  onChange,
}: {
  index: number;
  count: number;
  label: string;
  onChange: (position: number) => void;
}) {
  return (
    <Select
      className={styles.position}
      aria-label={label}
      value={index}
      onChange={(event) => onChange(Number(event.target.value))}
    >
      {Array.from({ length: count }, (_, position) => (
        <option key={position} value={position}>{position + 1}</option>
      ))}
    </Select>
  );
}

export function FormulasEditor() {
  const { t } = useTranslation();
  const query = useApartmentFormulaConfig();
  const updateMut = useUpdateApartmentFormulaConfig();

  const [draft, setDraft] = useState<ApartmentFormulaConfig | null>(null);
  const cfg = draft ?? query.data;
  const [orderNotice, setOrderNotice] = useState('');
  const [saved, setSaved] = useState(false);
  const [newDistrictName, setNewDistrictName] = useState('');
  const [newDistrictPrice, setNewDistrictPrice] = useState('');
  const [newClassName, setNewClassName] = useState('');
  const [newClassCost, setNewClassCost] = useState('');

  const [draggedDistrictIdx, setDraggedDistrictIdx] = useState<number | null>(null);
  const [draggedRepairIdx, setDraggedRepairIdx] = useState<number | null>(null);

  if (!cfg) {
    return query.isError
      ? (
        <div className={styles.actionsRow}>
          <Callout tone="danger">{t('formulas.loadError')}</Callout>
          <Button variant="secondary" loading={query.isFetching} onClick={() => void query.refetch()}>
            {t('common.retry')}
          </Button>
        </div>
      )
      : <Spinner label={t('common.loading')} />;
  }

  function setCfg(update: (previous: ApartmentFormulaConfig | null) => ApartmentFormulaConfig | null) {
    setDraft((current) => update(current ?? (query.data ? structuredClone(query.data) : null)));
  }

  function handleSave() {
    if (!draft) return;
    setSaved(false);
    updateMut.mutate(draft, {
      onSuccess: () => {
        setDraft((current) => current === draft ? null : current);
        setSaved(true);
      },
    });
  }

  // Scale formula handlers
  function setScaleParam(key: 'a' | 'b', val: string) {
    const num = parseFloat(val);
    if (isNaN(num)) return;
    setCfg((prev) => prev ? { ...prev, scale_formula: { ...prev.scale_formula, [key]: num } } : null);
  }

  // District handlers
  function updateDistrictPrice(index: number, priceStr: string) {
    const p = parseFloat(priceStr);
    if (isNaN(p)) return;
    setCfg((prev) => {
      if (!prev) return null;
      const nextDistricts = [...prev.district_prices];
      const cur = nextDistricts[index];
      if (!cur) return prev;
      nextDistricts[index] = { name: cur.name, price: p };
      return { ...prev, district_prices: nextDistricts };
    });
  }

  function deleteDistrict(index: number) {
    setCfg((prev) => {
      if (!prev) return null;
      const nextDistricts = prev.district_prices.filter((_, i) => i !== index);
      return { ...prev, district_prices: nextDistricts };
    });
  }

  function addDistrict() {
    const name = newDistrictName.trim();
    const price = parseFloat(newDistrictPrice);
    if (!name || isNaN(price)) return;
    setCfg((prev) => {
      if (!prev) return null;
      return {
        ...prev,
        district_prices: [...prev.district_prices, { name, price }],
      };
    });
    setNewDistrictName('');
    setNewDistrictPrice('');
  }

  function moveDistrict(from: number, to: number) {
    const district = cfg?.district_prices[from];
    if (!district || from === to) return;
    setCfg((previous) => previous ? {
      ...previous,
      district_prices: moveRow(previous.district_prices, from, to),
    } : previous);
    setOrderNotice(t('formulas.moved', { name: district.name, position: to + 1 }));
  }

  // Repair class handlers
  function updateClassCost(index: number, costStr: string) {
    const cost = parseFloat(costStr);
    if (isNaN(cost)) return;
    setCfg((prev) => {
      if (!prev) return null;
      const nextClasses = [...prev.repair_classes];
      const cur = nextClasses[index];
      if (!cur) return prev;
      nextClasses[index] = { id: cur.id, name: cur.name, unit_cost: cost };
      return { ...prev, repair_classes: nextClasses };
    });
  }

  function deleteClass(index: number) {
    setCfg((prev) => {
      if (!prev) return null;
      const nextClasses = prev.repair_classes.filter((_, i) => i !== index);
      return { ...prev, repair_classes: nextClasses };
    });
  }

  function addClass() {
    const name = newClassName.trim();
    const cost = parseFloat(newClassCost);
    if (!name || isNaN(cost)) return;
    const id = `class_${Date.now()}`;
    setCfg((prev) => {
      if (!prev) return null;
      return {
        ...prev,
        repair_classes: [...prev.repair_classes, { id, name, unit_cost: cost }],
      };
    });
    setNewClassName('');
    setNewClassCost('');
  }

  function moveRepair(from: number, to: number) {
    const repair = cfg?.repair_classes[from];
    if (!repair || from === to) return;
    setCfg((previous) => previous ? {
      ...previous,
      repair_classes: moveRow(previous.repair_classes, from, to),
    } : previous);
    setOrderNotice(t('formulas.moved', { name: repair.name, position: to + 1 }));
  }

  function acceptDrop(event: DragEvent) {
    event.preventDefault();
  }

  // Floor matrix handler
  function setFloorMatrixCoeff(ooFloor: ApartmentFloor, oaFloor: ApartmentFloor, valStr: string) {
    const val = parseFloat(valStr);
    if (isNaN(val)) return;
    setCfg((prev) => {
      if (!prev) return null;
      return {
        ...prev,
        floor_matrix: {
          ...prev.floor_matrix,
          [ooFloor]: {
            ...prev.floor_matrix[ooFloor],
            [oaFloor]: val,
          },
        },
      };
    });
  }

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

  const districtNames = new Map<string, number>();
  const districtKeys = cfg.district_prices.map(({ name }) => {
    const index = districtNames.get(name) ?? 0;
    districtNames.set(name, index + 1);
    return JSON.stringify([name, index]);
  });

  return (
    <div className={styles.container}>
      <p className="u-visually-hidden" role="status">{orderNotice}</p>
      <div className={styles.headerRow}>
        <div className={styles.actionsRow}>
          <Button
            loading={updateMut.isPending}
            disabled={!draft}
            onClick={handleSave}
          >
            <Save size={14} />
            {t('formulas.saveBtn')}
          </Button>

          {saved && !draft && !updateMut.isPending && (
            <span className={styles.savedBadge} role="status">
              <Check size={14} style={{ display: 'inline', marginRight: 4 }} />
              {t('formulas.savedOk')}
            </span>
          )}
        </div>
      </div>

      {updateMut.isError && <Callout tone="danger">{t('formulas.saveError')}</Callout>}

      <div className={styles.grid2}>
        {/* 1. Scale function */}
        <Card>
          <CardHeader title={t('formulas.scaleTitle')} />
          <div className={styles.section}>
            <p className={styles.formulaDesc}>
              {t('formulas.scaleDesc')}
            </p>
            <div className={styles.formulaCode}>y = a · s ^ b</div>

            <div className={styles.scaleInputs}>
              <div className={styles.scaleField}>
                <label className={styles.scaleLabel} htmlFor="formula-scale-a">a =</label>
                <Input
                  className={styles.numInput}
                  type="number"
                  step="0.01"
                  id="formula-scale-a"
                  value={cfg.scale_formula.a ?? 1.17}
                  onChange={(e) => setScaleParam('a', e.target.value)}
                />
              </div>
              <div className={styles.scaleField}>
                <label className={styles.scaleLabel} htmlFor="formula-scale-b">b =</label>
                <Input
                  className={styles.numInput}
                  type="number"
                  step="0.01"
                  id="formula-scale-b"
                  value={cfg.scale_formula.b ?? -0.05}
                  onChange={(e) => setScaleParam('b', e.target.value)}
                />
              </div>
            </div>
          </div>
        </Card>

        {/* 2. Condition coefficients */}
        <Card>
          <CardHeader title={t('formulas.conditionTitle')} />
          <div className={styles.section}>
            <p className={styles.formulaDesc}>{t('formulas.conditionDesc')}</p>
            <div className={styles.tableWrapper} role="region" aria-label={t('formulas.conditionTitle')} tabIndex={0}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>{t('formulas.conditionCol')}</th>
                    <th style={{ textAlign: 'right' }}>{t('formulas.coeffCol')}</th>
                  </tr>
                </thead>
                <tbody>
                  {conditions.map(({ id, labelKey }) => (
                    <tr key={id}>
                      <td>{t(labelKey)}</td>
                      <td align="right">
                        <Input
                          className={styles.numInput}
                          type="number"
                          step="0.01"
                          disabled
                          aria-label={t(labelKey)}
                          value={cfg.condition_coefficients[id] ?? 1.0}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </Card>
      </div>

      {/* 3. Floor matrix */}
      <Card>
        <CardHeader title={t('formulas.floorTitle')} />
        <div className={styles.section}>
          <p className={styles.formulaDesc}>{t('formulas.floorDesc')}</p>
          <div className={styles.tableWrapper} role="region" aria-label={t('formulas.floorTitle')} tabIndex={0}>
            <table className={styles.matrixTable}>
              <thead>
                <tr>
                  <th className={styles.rowHeader}>{t('formulas.floorOORow')} \ {t('formulas.floorOACol')}</th>
                  {floors.map((f) => (
                    <th key={f.id} scope="col">{t(f.labelKey)}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {floors.map((oo) => (
                  <tr key={oo.id}>
                    <th scope="row" className={styles.rowHeader}>
                      <strong>{t(oo.labelKey)}</strong>
                    </th>
                    {floors.map((oa) => (
                      <td key={oa.id}>
                        <Input
                          className={styles.matrixInput}
                          type="number"
                          step="0.01"
                          min="0.5"
                          max="2.0"
                          aria-label={t('formulas.floorCell', { subject: t(oo.labelKey), analog: t(oa.labelKey) })}
                          value={cfg.floor_matrix?.[oo.id]?.[oa.id] ?? 1.0}
                          onChange={(e) => setFloorMatrixCoeff(oo.id, oa.id, e.target.value)}
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </Card>

      <div className={styles.grid2}>
        {/* 4. District Prices */}
        <Card>
          <CardHeader title={t('formulas.districtsTitle')} />
          <div className={styles.section}>
            <p className={styles.formulaDesc}>{t('formulas.districtsDesc')}</p>
            <div className={styles.tableWrapper} role="region" aria-label={t('formulas.districtsTitle')} tabIndex={0}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th scope="col">{t('formulas.order')}</th>
                    <th>{t('formulas.districtNameCol')}</th>
                    <th style={{ textAlign: 'right' }}>{t('formulas.districtPriceCol')}</th>
                    <th scope="col"><span className="u-visually-hidden">{t('common.actions')}</span></th>
                  </tr>
                </thead>
                <tbody>
                  {cfg.district_prices.map((d: DistrictPrice, idx: number) => (
                    <tr
                      key={districtKeys[idx]}
                      draggable
                      onDragStart={() => setDraggedDistrictIdx(idx)}
                      onDragEnd={() => setDraggedDistrictIdx(null)}
                      onDragOver={acceptDrop}
                      onDrop={(event) => {
                        event.preventDefault();
                        if (draggedDistrictIdx !== null) moveDistrict(draggedDistrictIdx, idx);
                        setDraggedDistrictIdx(null);
                      }}
                      className={draggedDistrictIdx === idx ? styles.draggingRow : undefined}
                    >
                      <td>
                        <div className={styles.order}>
                          <span className={styles.dragHandle} title={t('formulas.moveRow')} aria-hidden="true">
                            <GripVertical size={16} />
                          </span>
                          <RowPosition
                            index={idx}
                            count={cfg.district_prices.length}
                            label={t('formulas.position', { name: d.name })}
                            onChange={(position) => moveDistrict(idx, position)}
                          />
                        </div>
                      </td>
                      <th className={styles.itemName} scope="row">{d.name}</th>
                      <td align="right">
                        <Input
                          className={styles.numInput}
                          type="number"
                          step="1000"
                          aria-label={`${d.name} · ${t('formulas.districtPriceCol')}`}
                          value={d.price}
                          onChange={(e) => updateDistrictPrice(idx, e.target.value)}
                        />
                      </td>
                      <td align="center">
                        <Button
                          size="sm"
                          variant="ghost"
                          aria-label={t('common.delete')}
                          onClick={() => deleteDistrict(idx)}
                        >
                          <Trash2 size={14} />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className={styles.addRow}>
              <Input
                aria-label={t('formulas.newDistrictPlaceholder')}
                placeholder={t('formulas.newDistrictPlaceholder')}
                value={newDistrictName}
                onChange={(e) => setNewDistrictName(e.target.value)}
              />
              <Input
                aria-label={t('formulas.newPricePlaceholder')}
                placeholder={t('formulas.newPricePlaceholder')}
                type="number"
                value={newDistrictPrice}
                onChange={(e) => setNewDistrictPrice(e.target.value)}
              />
              <Button size="sm" variant="secondary" onClick={addDistrict}>
                <Plus size={14} />
                {t('common.add')}
              </Button>
            </div>
          </div>
        </Card>

        {/* 5. Repair Classes */}
        <Card>
          <CardHeader title={t('formulas.repairTitle')} />
          <div className={styles.section}>
            <p className={styles.formulaDesc}>{t('formulas.repairDesc')}</p>
            <div className={styles.tableWrapper} role="region" aria-label={t('formulas.repairTitle')} tabIndex={0}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th scope="col">{t('formulas.order')}</th>
                    <th>{t('formulas.repairClassCol')}</th>
                    <th style={{ textAlign: 'right' }}>{t('formulas.repairCostCol')}</th>
                    <th scope="col"><span className="u-visually-hidden">{t('common.actions')}</span></th>
                  </tr>
                </thead>
                <tbody>
                  {cfg.repair_classes.map((rc: RepairClass, idx: number) => (
                    <tr
                      key={rc.id || idx}
                      draggable
                      onDragStart={() => setDraggedRepairIdx(idx)}
                      onDragEnd={() => setDraggedRepairIdx(null)}
                      onDragOver={acceptDrop}
                      onDrop={(event) => {
                        event.preventDefault();
                        if (draggedRepairIdx !== null) moveRepair(draggedRepairIdx, idx);
                        setDraggedRepairIdx(null);
                      }}
                      className={draggedRepairIdx === idx ? styles.draggingRow : undefined}
                    >
                      <td>
                        <div className={styles.order}>
                          <span className={styles.dragHandle} title={t('formulas.moveRow')} aria-hidden="true">
                            <GripVertical size={16} />
                          </span>
                          <RowPosition
                            index={idx}
                            count={cfg.repair_classes.length}
                            label={t('formulas.position', { name: rc.name })}
                            onChange={(position) => moveRepair(idx, position)}
                          />
                        </div>
                      </td>
                      <th className={styles.itemName} scope="row">{rc.name}</th>
                      <td align="right">
                        <Input
                          className={styles.numInput}
                          type="number"
                          step="1"
                          aria-label={`${rc.name} · ${t('formulas.repairCostCol')}`}
                          value={rc.unit_cost}
                          onChange={(e) => updateClassCost(idx, e.target.value)}
                        />
                      </td>
                      <td align="center">
                        <Button
                          size="sm"
                          variant="ghost"
                          aria-label={t('common.delete')}
                          onClick={() => deleteClass(idx)}
                        >
                          <Trash2 size={14} />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className={styles.addRow}>
              <Input
                aria-label={t('formulas.newClassPlaceholder')}
                placeholder={t('formulas.newClassPlaceholder')}
                value={newClassName}
                onChange={(e) => setNewClassName(e.target.value)}
              />
              <Input
                aria-label={t('formulas.newCostPlaceholder')}
                placeholder={t('formulas.newCostPlaceholder')}
                type="number"
                value={newClassCost}
                onChange={(e) => setNewClassCost(e.target.value)}
              />
              <Button size="sm" variant="secondary" onClick={addClass}>
                <Plus size={14} />
                {t('common.add')}
              </Button>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
