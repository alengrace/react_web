/* Lightweight runtime performance instrumentation (development builds). */

const isDev = process.env.NODE_ENV !== 'production';
export const SLOW_COMMIT_MS = 16; // one frame at 60fps

/** <Profiler onRender> callback: warn about React commits that would drop a frame. */
export function onRenderProfile(id, phase, actualDuration, baseDuration) {
  if (isDev && actualDuration > SLOW_COMMIT_MS) {
    console.warn(
      `[perf] <${id}> ${phase} commit took ${actualDuration.toFixed(1)}ms (un-memoized estimate ${baseDuration.toFixed(1)}ms)`,
    );
  }
}

const defaultReport = (name, value) => console.info(`[perf] ${name}: ${Math.round(value)}ms`);

/** Reports page-load metrics: TTFB, DOMContentLoaded, Largest Contentful Paint. */
export function observePageMetrics(report = defaultReport) {
  if (typeof window === 'undefined' || typeof PerformanceObserver === 'undefined') return;

  try {
    let lcp = 0;
    const observer = new PerformanceObserver((list) => {
      const entries = list.getEntries();
      lcp = entries[entries.length - 1]?.startTime || lcp;
    });
    observer.observe({ type: 'largest-contentful-paint', buffered: true });
    // LCP is final once the user interacts or the page is hidden.
    const flush = () => {
      if (lcp) report('LCP', lcp);
      observer.disconnect();
    };
    window.addEventListener('pointerdown', flush, { once: true });
    window.addEventListener('visibilitychange', flush, { once: true });
  } catch {
    /* LCP unsupported in this browser */
  }

  const reportNavigation = () => {
    const [nav] = performance.getEntriesByType('navigation');
    if (!nav) return;
    report('TTFB', nav.responseStart);
    report('DOMContentLoaded', nav.domContentLoadedEventEnd);
  };
  if (document.readyState === 'complete') reportNavigation();
  else window.addEventListener('load', () => setTimeout(reportNavigation, 0), { once: true });
}
