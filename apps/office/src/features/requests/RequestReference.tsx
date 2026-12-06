import { useId } from 'react';
import styles from './RequestReference.module.css';

export function RequestReference({ value, label }: { value: string; label: string }) {
  const panelId = useId();

  return (
    <>
      <button
        type="button"
        className={styles.trigger}
        aria-label={label}
        title={value}
        popoverTarget={panelId}
      >
        <span aria-hidden="true">!</span>
      </button>
      <div id={panelId} popover="auto" className={styles.panel}>
        <span className={styles.label}>{label}</span>
        <code className={styles.value}>{value}</code>
      </div>
    </>
  );
}
