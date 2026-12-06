import { LanguageMenu } from '@appraisal/ui';
import { Globe } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export function LanguageToggle() {
  const { i18n, t } = useTranslation();
  const language = i18n.resolvedLanguage ?? i18n.language;

  return (
    <LanguageMenu
      label={t('lang.select')}
      value={language.startsWith('en') ? 'en' : 'ru'}
      icon={<Globe size={17} aria-hidden="true" />}
      onChange={(next) => void i18n.changeLanguage(next)}
    />
  );
}
