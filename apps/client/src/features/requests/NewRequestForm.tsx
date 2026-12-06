import { objectTypeLabels, type ObjectType } from '@appraisal/api-client';
import { Button, Callout, Field, Input, Select } from '@appraisal/ui';
import { useAuth } from '@appraisal/auth';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';
import { useCreateRequest } from './queries';
import styles from './NewRequestForm.module.css';

const objectTypes = Object.keys(objectTypeLabels) as [ObjectType, ...ObjectType[]];

export function NewRequestForm() {
  const { t } = useTranslation();
  const create = useCreateRequest();
  const { user } = useAuth();
  const email = user?.profile.email ?? '';

  const schema = useMemo(
    () =>
      z.object({
        email: z.string().trim().min(1, t('form.errEmailRequired')).email(t('form.errEmailFormat')),
        phone_number: z
          .string()
          .trim()
          .min(1, t('form.errPhoneRequired'))
          .transform((value) => value.replace(/[\s()-]/g, ''))
          .pipe(z.string().regex(/^\+?[1-9]\d{7,14}$/, t('form.errPhoneFormat'))),
        object_type: z.enum(objectTypes),
        address: z.string().trim().max(500, t('form.errAddressLength')).optional(),
      }),
    [t],
  );
  type FormValues = z.infer<typeof schema>;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    mode: 'onTouched',
    defaultValues: { object_type: 'apartment', email, phone_number: '', address: '' },
  });

  const onSubmit = handleSubmit((values) => {
    create.mutate(
      { ...values, address: values.address || undefined },
      { onSuccess: () => reset() },
    );
  });

  return (
    <form className={styles.form} onSubmit={onSubmit} noValidate>
      <Field label={t('form.email')} htmlFor="email" error={errors.email?.message}>
        <Input id="email" type="email" autoComplete="email" required placeholder={t('form.emailPlaceholder')} {...register('email')} />
      </Field>

      <Field label={t('form.phone')} htmlFor="phone" error={errors.phone_number?.message}>
        <Input id="phone" type="tel" autoComplete="tel" required placeholder="+7 900 000-00-00" {...register('phone_number')} />
      </Field>

      <Field label={t('form.objectType')} htmlFor="object_type">
        <Select id="object_type" {...register('object_type')}>
          {objectTypes.map((type) => (
            <option key={type} value={type}>
              {t(`object.${type}`)}
            </option>
          ))}
        </Select>
      </Field>

      <Field label={t('form.address')} htmlFor="address" hint={t('form.addressHint')} error={errors.address?.message}>
        <Input id="address" autoComplete="street-address" maxLength={500} placeholder={t('form.addressPlaceholder')} {...register('address')} />
      </Field>

      {create.isError && <Callout tone="danger">{t('form.fail')}</Callout>}
      {create.isSuccess && (
        <div className={styles.success}>
          <Callout tone="go">{t('form.ok')}</Callout>
          <Link to="/">{t('home.back')}<ArrowRight size={15} aria-hidden="true" /></Link>
        </div>
      )}

      <Button type="submit" loading={isSubmitting || create.isPending}>
        {t('form.submit')}
      </Button>
    </form>
  );
}
