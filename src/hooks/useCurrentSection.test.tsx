import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, render, renderHook } from '@testing-library/react';
import useCurrentSection from './useCurrentSection';

type Callback = (entries: Partial<IntersectionObserverEntry>[]) => void;

/** Records each IntersectionObserver the hook makes, so a test can report crossings to it. */
const stubObserver = () => {
  const made: {
    callback: Callback;
    options?: IntersectionObserverInit;
    watched: Element[];
    disconnect: ReturnType<typeof vi.fn>;
  }[] = [];
  class FakeObserver {
    constructor(callback: Callback, options?: IntersectionObserverInit) {
      made.push({ callback, options, watched: this.watched, disconnect: this.disconnect });
    }
    watched: Element[] = [];
    disconnect = vi.fn();
    observe(element: Element) {
      this.watched.push(element);
    }
  }
  vi.stubGlobal('IntersectionObserver', FakeObserver);
  return made;
};

const Sections = () => (
  <main>
    <section id="interests" />
    <section id="journey" />
    <section />
  </main>
);

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('useCurrentSection', () => {
  it('starts empty and watches every section in main through a band 40% down the window', () => {
    const made = stubObserver();
    render(<Sections />);

    const { result } = renderHook(() => useCurrentSection());

    expect(result.current).toBe('');
    expect(made).toHaveLength(1);
    expect(made[0].options).toEqual({ rootMargin: '-40% 0px -60% 0px' });
    expect(made[0].watched.map((section) => section.id)).toEqual(['interests', 'journey', '']);
  });

  it('returns the id of the section crossing the band, and ignores sections leaving it', () => {
    const made = stubObserver();
    const { container } = render(<Sections />);
    const [interests, journey] = container.querySelectorAll('section');
    const { result } = renderHook(() => useCurrentSection());

    act(() => made[0].callback([{ isIntersecting: true, target: journey }]));
    expect(result.current).toBe('journey');

    act(() => made[0].callback([{ isIntersecting: false, target: interests }]));
    expect(result.current).toBe('journey');
  });

  it('stops watching when the component goes', () => {
    const made = stubObserver();
    render(<Sections />);
    const { unmount } = renderHook(() => useCurrentSection());

    unmount();

    expect(made[0].disconnect).toHaveBeenCalledOnce();
  });

  it('does nothing on a page with no sections', () => {
    const made = stubObserver();

    const { result } = renderHook(() => useCurrentSection());

    expect(result.current).toBe('');
    expect(made).toHaveLength(0);
  });

  it('does nothing in a browser without IntersectionObserver', () => {
    // jsdom has none, so nothing is stubbed here.
    expect('IntersectionObserver' in window).toBe(false);
    render(<Sections />);

    const { result } = renderHook(() => useCurrentSection());

    expect(result.current).toBe('');
  });
});
