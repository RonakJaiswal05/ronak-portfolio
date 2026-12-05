/**
 * Asynchronous setup work (shader compiles, texture bakes) that the intro's
 * progress bar should wait for. Scene components register a promise while
 * mounting; the load tracker awaits them all before declaring "ready".
 */
const tasks = new Set<Promise<unknown>>();

export function trackLoad<T>(task: Promise<T>): Promise<T> {
  tasks.add(task);
  task.finally(() => tasks.delete(task)).catch(() => undefined);
  return task;
}

export function pendingLoads(): Promise<unknown> {
  return Promise.allSettled([...tasks]);
}
