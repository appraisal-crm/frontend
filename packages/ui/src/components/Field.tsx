import {
  cloneElement,
  forwardRef,
  useId,
  type InputHTMLAttributes,
  type AriaAttributes,
  type ReactElement,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from 'react';
import styles from './Field.module.css';

export function Field({
  label,
  error,
  hint,
  htmlFor,
  children,
}: {
  label: string;
  error?: string;
  hint?: string;
  htmlFor: string;
  children: ReactElement<AriaAttributes>;
}) {
  const feedbackId = useId();
  const describedBy = [children.props['aria-describedby'], (error || hint) && feedbackId]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={styles.field} data-invalid={error ? '' : undefined}>
      <label className={styles.label} htmlFor={htmlFor}>
        {label}
      </label>
      {cloneElement(children, {
        'aria-describedby': describedBy || undefined,
        'aria-invalid': error ? true : children.props['aria-invalid'],
      })}
      {error ? (
        <p id={feedbackId} className={styles.error}>{error}</p>
      ) : hint ? (
        <p id={feedbackId} className={styles.hint}>{hint}</p>
      ) : null}
    </div>
  );
}

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  function Input({ className, ...rest }, ref) {
    return <input ref={ref} className={[styles.control, className].filter(Boolean).join(' ')} {...rest} />;
  },
);

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(
  function Textarea({ className, ...rest }, ref) {
    return (
      <textarea
        ref={ref}
        className={[styles.control, styles.textarea, className].filter(Boolean).join(' ')}
        {...rest}
      />
    );
  },
);

export const Select = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement>>(
  function Select({ className, children, ...rest }, ref) {
    return (
      <div className={styles.selectWrap}>
        <select ref={ref} className={[styles.control, styles.select, className].filter(Boolean).join(' ')} {...rest}>
          {children}
        </select>
      </div>
    );
  },
);

export { useId };
