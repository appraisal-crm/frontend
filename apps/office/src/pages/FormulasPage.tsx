import { useTranslation } from 'react-i18next';
import { PageHead } from '../components/PageHead';
import { FormulasEditor } from '../features/formulas/FormulasEditor';
import styles from './page.module.css';

export function FormulasPage() {
  const { t } = useTranslation();

  return (
    <div>
      <PageHead title={t('formulas.title')} description={t('formulas.description')} />
      <div className={styles.gap}>
        <FormulasEditor />
      </div>
    </div>
  );
}
