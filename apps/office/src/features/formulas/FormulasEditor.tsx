import {
  type ApartmentCondition,
  type ApartmentFloor,
  type ApartmentFormulaConfig,
  type DistrictPrice,
  type RepairClass,
} from '@appraisal/api-client';
import { Button, Callout, Card, CardHeader, Input, Spinner } from '@appraisal/ui';
import { Check, GripVertical, Plus, Save, Trash2 } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  useApartmentFormulaConfig,
  useUpdateApartmentFormulaConfig,
} from './queries';
import styles from './FormulasEditor.module.css';

export function FormulasEditor() {
  const { t } = useTranslation();
  const query = useApartmentFormulaConfig();
  const updateMut = useUpdateApartmentFormulaConfig();

  const [cfg, setCfg] = useState<ApartmentFormulaConfig | null>(null);
  const [saved, setSaved] = useState(false);
  const [newDistrictName, setNewDistrictName] = useState('');
  const [newDistrictPrice, setNewDistrictPrice] = useState('');
  const [newClassName, setNewClassName] = useState('');
  const [newClassCost, setNewClassCost] = useState('');

  const [draggedDistrictIdx, setDraggedDistrictIdx] = useState<number | null>(null);
  const [draggedRepairIdx, setDraggedRepairIdx] = useState<number | null>(null);

  useEffect(() => {
    if (query.data) {
      setCfg(JSON.parse(JSON.stringify(query.data)) as ApartmentFormulaConfig);
    }
  }, [query.data]);

  if (query.isLoading || !cfg) {
    return <Spinner />;
  }

  if (query.isError) {
    return <Callout tone="danger">{t('formulas.loadError')}</Callout>;
  }

  function handleSave() {
    if (!cfg) return;
    setSaved(false);
    updateMut.mutate(cfg, {
      onSuccess: () => setSaved(true),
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

  function handleDistrictDragStart(index: number) {
    setDraggedDistrictIdx(index);
  }

  function handleDistrictDragOver(e: React.DragEvent) {
    e.preventDefault();
  }

  function handleDistrictDrop(targetIdx: number) {
    if (draggedDistrictIdx === null || draggedDistrictIdx === targetIdx) return;
    setCfg((prev) => {
      if (!prev) return null;
      const list = [...prev.district_prices];
      const [item] = list.splice(draggedDistrictIdx, 1);
      if (!item) return prev;
      list.splice(targetIdx, 0, item);
      return { ...prev, district_prices: list };
    });
    setDraggedDistrictIdx(null);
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

  function handleRepairDragStart(index: number) {
    setDraggedRepairIdx(index);
  }

  function handleRepairDragOver(e: React.DragEvent) {
    e.preventDefault();
  }

  function handleRepairDrop(targetIdx: number) {
    if (draggedRepairIdx === null || draggedRepairIdx === targetIdx) return;
    setCfg((prev) => {
      if (!prev) return null;
      const list = [...prev.repair_classes];
      const [item] = list.splice(draggedRepairIdx, 1);
      if (!item) return prev;
      list.splice(targetIdx, 0, item);
      return { ...prev, repair_classes: list };
    });
    setDraggedRepairIdx(null);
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

  return (
    <div className={styles.container}>
      <div className={styles.headerRow}>
        <div className={styles.actionsRow}>
          <Button
            loading={updateMut.isPending}
            onClick={handleSave}
          >
            <Save size={14} />
            {t('formulas.saveBtn')}
          </Button>

          {saved && !updateMut.isPending && (
            <span className={styles.savedBadge}>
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
                <span className={styles.scaleLabel}>a =</span>
                <Input
                  className={styles.numInput}
                  type="number"
                  step="0.01"
                  value={cfg.scale_formula.a ?? 1.17}
                  onChange={(e) => setScaleParam('a', e.target.value)}
                />
              </div>
              <div className={styles.scaleField}>
                <span className={styles.scaleLabel}>b =</span>
                <Input
                  className={styles.numInput}
                  type="number"
                  step="0.01"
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
            <div className={styles.tableWrapper}>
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
          <div className={styles.tableWrapper}>
            <table className={styles.matrixTable}>
              <thead>
                <tr>
                  <th className={styles.rowHeader}>{t('formulas.floorOORow')} \ {t('formulas.floorOACol')}</th>
                  {floors.map((f) => (
                    <th key={f.id}>{t(f.labelKey)} (ОА)</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {floors.map((oo) => (
                  <tr key={oo.id}>
                    <th className={styles.rowHeader}>
                      <strong>{t(oo.labelKey)} (ОО)</strong>
                    </th>
                    {floors.map((oa) => (
                      <td key={oa.id}>
                        <Input
                          className={styles.matrixInput}
                          type="number"
                          step="0.01"
                          min="0.5"
                          max="2.0"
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
            <div className={styles.tableWrapper}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th style={{ width: 28 }}></th>
                    <th>{t('formulas.districtNameCol')}</th>
                    <th style={{ textAlign: 'right' }}>{t('formulas.districtPriceCol')}</th>
                    <th style={{ width: 40 }}></th>
                  </tr>
                </thead>
                <tbody>
                  {cfg.district_prices.map((d: DistrictPrice, idx: number) => (
                    <tr
                      key={idx}
                      draggable
                      onDragStart={() => handleDistrictDragStart(idx)}
                      onDragOver={handleDistrictDragOver}
                      onDrop={() => handleDistrictDrop(idx)}
                      className={draggedDistrictIdx === idx ? styles.draggingRow : undefined}
                    >
                      <td align="center">
                        <span className={styles.dragHandle} title="Перетащите для изменения порядка">
                          <GripVertical size={16} />
                        </span>
                      </td>
                      <td>{d.name}</td>
                      <td align="right">
                        <Input
                          className={styles.numInput}
                          type="number"
                          step="1000"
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

            <div className={styles.addDistrictRow}>
              <Input
                placeholder={t('formulas.newDistrictPlaceholder')}
                value={newDistrictName}
                onChange={(e) => setNewDistrictName(e.target.value)}
              />
              <Input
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
            <div className={styles.tableWrapper}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th style={{ width: 28 }}></th>
                    <th>{t('formulas.repairClassCol')}</th>
                    <th style={{ textAlign: 'right' }}>{t('formulas.repairCostCol')}</th>
                    <th style={{ width: 40 }}></th>
                  </tr>
                </thead>
                <tbody>
                  {cfg.repair_classes.map((rc: RepairClass, idx: number) => (
                    <tr
                      key={rc.id || idx}
                      draggable
                      onDragStart={() => handleRepairDragStart(idx)}
                      onDragOver={handleRepairDragOver}
                      onDrop={() => handleRepairDrop(idx)}
                      className={draggedRepairIdx === idx ? styles.draggingRow : undefined}
                    >
                      <td align="center">
                        <span className={styles.dragHandle} title="Перетащите для изменения порядка">
                          <GripVertical size={16} />
                        </span>
                      </td>
                      <td>{rc.name}</td>
                      <td align="right">
                        <Input
                          className={styles.numInput}
                          type="number"
                          step="1"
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

            <div className={styles.addClassRow}>
              <Input
                placeholder={t('formulas.newClassPlaceholder')}
                value={newClassName}
                onChange={(e) => setNewClassName(e.target.value)}
              />
              <Input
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
