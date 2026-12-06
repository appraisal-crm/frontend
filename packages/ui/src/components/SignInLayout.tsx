import type { ReactNode } from 'react';
import styles from './SignInLayout.module.css';

export function SignInLayout({
  brand,
  controls,
  title,
  description,
  action,
}: {
  brand: ReactNode;
  controls: ReactNode;
  title: string;
  description: string;
  action: ReactNode;
}) {
  return (
    <div className={styles.screen}>
      <header className={styles.header}>
        {brand}
        <div className={styles.controls}>{controls}</div>
      </header>
      <main className={styles.main}>
        <div className={styles.body}>
          <h1 className={styles.title}>{title}</h1>
          <p className={styles.description}>{description}</p>
          <div className={styles.action}>{action}</div>
        </div>
        <div className={styles.art} aria-hidden="true" />
      </main>
    </div>
  );
}
