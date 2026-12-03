import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { usePageMetrics } from './usePageMetrics';

type Entry = Partial<PerformanceEntry & { value: number; hadRecentInput: boolean }>;

/**
 * A PerformanceObserver that supports the given entry types, and lets the test hand
 * entries to whichever observer watches a type.
 */
const stubPerformanceObserver = (supportedEntryTypes: string[]) => {
  const watching = new Map<string, (entries: Entry[]) => void>();
  const disconnect = vi.fn();
  class FakeObserver {
    static readonly supportedEntryTypes = supportedEntryTypes;
    constructor(private readonly callback: (list: { getEntries: () => Entry[] }) => void) {}
    observe({ type }: { type: string }) {
      watching.set(type, (entries) => this.callback({ getEntries: () => entries }));
    }
    disconnect = disconnect;
  }
  vi.stubGlobal('PerformanceObserver', FakeObserver);
  return {
    report: (type: string, entries: Entry[]) => act(() => watching.get(type)?.(entries)),
    watching,
    disconnect,
  };
};

const stubTimings = (
  navigation: Partial<PerformanceNavigationTiming> | undefined,
  resources: Partial<PerformanceResourceTiming>[]
) => {
  vi.spyOn(performance, 'getEntriesByType').mockImplementation(
    (type: string) =>
      (type === 'navigation' ? (navigation ? [navigation] : []) : resources) as PerformanceEntryList
  );
};

/** The page has loaded; the hook reads the timings on the next tick. */
const settle = () => act(() => vi.runOnlyPendingTimers());

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('usePageMetrics', () => {
  it('starts with no numbers, matching the pre-built page', () => {
    stubPerformanceObserver([]);
    stubTimings(undefined, []);

    expect(renderHook(() => usePageMetrics()).result.current).toEqual({ settled: false });
  });

  it('reads load time and download size once the page has loaded', () => {
    stubPerformanceObserver([]);
    stubTimings({ loadEventEnd: 640, transferSize: 12_000 }, [
      { transferSize: 200_000 },
      { transferSize: 2_400 },
    ]);
    const { result } = renderHook(() => usePageMetrics());

    settle();

    expect(result.current).toEqual({
      loadMs: 640,
      transferBytes: 214_400,
      layoutShift: undefined,
      settled: true,
    });
  });

  it('leaves the load time out until the browser has filled it in', () => {
    stubPerformanceObserver([]);
    stubTimings({ loadEventEnd: 0, transferSize: 0 }, []);
    const { result } = renderHook(() => usePageMetrics());

    settle();

    expect(result.current.loadMs).toBeUndefined();
    expect(result.current.transferBytes).toBe(0);
  });

  it('reports the last largest paint the browser sends', () => {
    const observer = stubPerformanceObserver(['largest-contentful-paint']);
    stubTimings(undefined, []);
    const { result } = renderHook(() => usePageMetrics());

    observer.report('largest-contentful-paint', [{ startTime: 500 }, { startTime: 1234 }]);

    expect(result.current.paintMs).toBe(1234);
  });

  it('adds up layout shifts, leaving out the ones that followed input', () => {
    const observer = stubPerformanceObserver(['layout-shift']);
    stubTimings(undefined, []);
    const { result } = renderHook(() => usePageMetrics());

    observer.report('layout-shift', [
      { value: 0.01, hadRecentInput: false },
      { value: 0.5, hadRecentInput: true },
      { value: 0.004, hadRecentInput: false },
    ]);

    expect(result.current.layoutShift).toBeCloseTo(0.014);
  });

  it('counts no layout shift entries as zero where the browser measures shifts', () => {
    stubPerformanceObserver(['layout-shift']);
    stubTimings(undefined, []);
    const { result } = renderHook(() => usePageMetrics());

    settle();

    expect(result.current.layoutShift).toBe(0);
  });

  it('waits for the load event when the page is still loading', () => {
    stubPerformanceObserver([]);
    stubTimings({ loadEventEnd: 900, transferSize: 0 }, []);
    const readyState = vi.spyOn(document, 'readyState', 'get').mockReturnValue('loading');
    const { result } = renderHook(() => usePageMetrics());

    settle();
    expect(result.current.settled).toBe(false);

    readyState.mockReturnValue('complete');
    act(() => {
      window.dispatchEvent(new Event('load'));
    });
    settle();

    expect(result.current).toMatchObject({ loadMs: 900, settled: true });
  });

  it('stops observing when the component goes', () => {
    const observer = stubPerformanceObserver(['largest-contentful-paint', 'layout-shift']);
    stubTimings(undefined, []);
    const { unmount } = renderHook(() => usePageMetrics());
    expect([...observer.watching.keys()]).toEqual(['largest-contentful-paint', 'layout-shift']);

    unmount();

    expect(observer.disconnect).toHaveBeenCalledTimes(2);
  });
});
