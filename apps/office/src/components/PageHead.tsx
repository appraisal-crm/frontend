import styles from './PageHead.module.css';

export function PageHead({ title, description }: { title: string; description?: string }) {
  return (
    <header className={styles.head}>
      <h1 className={styles.title}>{title}</h1>
      {description && <p className={styles.description}>{description}</p>}
    </header>
  );
}
