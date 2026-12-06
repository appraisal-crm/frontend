import type { Inspector } from '@appraisal/api-client';

export function getInspectorName(id: string | null | undefined, inspectors: Inspector[] = []): string | null {
  if (!id) return null;
  const found = inspectors.find((inspector) => inspector.id === id);
  return found ? (found.name || found.username) : `${id.slice(0, 8)}…`;
}
