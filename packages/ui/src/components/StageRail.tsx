import styles from './StageRail.module.css';

export interface Stage {
  key: string;
  label: string;
}

export function StageRail({
  stages,
  current,
  label,
  variant = 'full',
}: {
  stages: Stage[];
  current: number;
  label: string;
  variant?: 'full' | 'compact';
}) {
  return (
    <ol className={styles.rail} data-variant={variant} aria-label={label} role="list">
      {stages.map((stage, index) => (
        <li
          key={stage.key}
          className={styles.step}
          data-state={index < current ? 'done' : index === current ? 'current' : 'todo'}
          aria-current={index === current ? 'step' : undefined}
        >
          <span className={styles.marker} aria-hidden="true" />
          <span className={styles.name}>{stage.label}</span>
        </li>
      ))}
    </ol>
  );
}
