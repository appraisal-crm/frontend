import type { ReactNode } from 'react';
import styles from './RecordsTable.module.css';

export function RecordsTable({
  label,
  columns,
  children,
}: {
  label: string;
  columns: readonly string[];
  children: ReactNode;
}) {
  return (
    <div className={styles.container}>
      <table className={styles.table} aria-label={label} role="table">
        <thead role="rowgroup">
          <tr role="row">
            {columns.map((column) => <th key={column} scope="col" role="columnheader">{column}</th>)}
          </tr>
        </thead>
        <tbody role="rowgroup">{children}</tbody>
      </table>
    </div>
  );
}

export function RecordCell({
  children,
  label,
  kind,
}: {
  children?: ReactNode;
  label?: string;
  kind?: 'subject' | 'action' | 'status';
}) {
  const className = kind ? styles[kind] : undefined;

  if (kind === 'subject') {
    return <th scope="row" role="rowheader" className={className}>{children}</th>;
  }

  return (
    <td className={className} role="cell">
      {label && <span className={styles.cellLabel}>{label}</span>}
      {children}
    </td>
  );
}
