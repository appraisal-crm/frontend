import styles from './BrandIdentity.module.css';

const logo = new URL('../assets/avangard.png', import.meta.url).href;

export function BrandIdentity({ name }: { name: string }) {
  return (
    <span className={styles.brand}>
      <img className={styles.mark} src={logo} alt="" width={40} height={40} />
      <strong className={styles.word}>{name}</strong>
    </span>
  );
}
