import { useAuth } from '@appraisal/auth';
import { Button, Callout, SignInLayout, useTheme } from '@appraisal/ui';
import { ArrowRight } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Brand } from './Brand';
import { LanguageToggle } from './LanguageToggle';
import { ThemeToggle } from './ThemeToggle';

export function SignInScreen() {
  const { login } = useAuth();
  const { t, i18n } = useTranslation();
  const { theme } = useTheme();
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);

  async function signIn() {
    setFailed(false);
    setPending(true);
    try {
      await login({ locale: i18n.language, theme });
    } catch {
      setFailed(true);
    } finally {
      setPending(false);
    }
  }

  return (
    <SignInLayout
      brand={<Brand />}
      controls={<><LanguageToggle /><ThemeToggle /></>}
      title={t('signin.title')}
      description={t('signin.lead')}
      action={
        <>
          <Button loading={pending} onClick={() => void signIn()}>
            {t('common.signIn')}
            <ArrowRight size={17} aria-hidden="true" />
          </Button>
          {failed && <Callout tone="danger">{t('signin.error')}</Callout>}
        </>
      }
    />
  );
}
