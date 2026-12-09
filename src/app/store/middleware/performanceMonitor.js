const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());

/** Dev-only middleware: warns when reducing + notifying subscribers for an action is slow. */
export default function createPerformanceMonitor({ thresholdMs = 4, log = console.warn } = {}) {
  return () => (next) => (action) => {
    const start = now();
    const result = next(action);
    const duration = now() - start;
    if (duration > thresholdMs) log(`[perf] ${action.type} took ${duration.toFixed(2)}ms (reduce + re-render)`);
    return result;
  };
}
