import { BrandIdentity } from '@appraisal/ui';
import { useTranslation } from 'react-i18next';

export function Brand() {
  const { t } = useTranslation();
  return <BrandIdentity name={t('brand.name')} />;
}
