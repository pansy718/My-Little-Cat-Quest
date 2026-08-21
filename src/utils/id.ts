let globalCounter = 0;

export function createUniqueId(prefix = 'id'): string {
  globalCounter = (globalCounter + 1) % 1000000;
  const timestamp = Date.now();
  const randomSuffix = Math.random().toString(36).slice(2, 9);
  return `${prefix}_${timestamp}_${globalCounter}_${randomSuffix}`;
}
