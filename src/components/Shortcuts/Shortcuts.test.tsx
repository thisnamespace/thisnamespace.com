import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { ThemeProvider } from '../../contexts/ThemeContext';
import { shortcuts } from '../../data/content';
import Shortcuts, { OPEN_SHORTCUTS_EVENT } from './Shortcuts';

const renderShortcuts = () =>
  render(
    <ThemeProvider>
      <main>
        <section id="journey" />
        <input aria-label="Search" />
      </main>
      <Shortcuts
        title={shortcuts.title}
        toggleLabel={shortcuts.toggleLabel}
        keys={shortcuts.keys}
      />
    </ThemeProvider>
  );

const dialog = () => screen.getByRole('dialog', { hidden: true });
const press = (key: string, options: KeyboardEventInit = {}, target: Element | Window = window) =>
  act(() => {
    fireEvent.keyDown(target, { key, ...options });
  });

beforeEach(() => {
  localStorage.clear();
  delete document.body.dataset.shortcuts;
  Element.prototype.scrollIntoView = vi.fn();
});

afterEach(() => {
  vi.restoreAllMocks();
  history.replaceState(null, '', '/');
});

describe('Shortcuts', () => {
  it('lists every shortcut with its key', () => {
    renderShortcuts();

    for (const item of shortcuts.keys) {
      expect(screen.getByText(item.action, { selector: 'dd' })).toBeInTheDocument();
    }
    expect(document.body.dataset.shortcuts).toBe('on');
  });

  it('opens the list on "?" and from the footer button\'s event', () => {
    renderShortcuts();

    press('?');
    expect(dialog()).toHaveAttribute('open');

    act(() => dialog().removeAttribute('open'));
    act(() => {
      window.dispatchEvent(new Event(OPEN_SHORTCUTS_EVENT));
    });
    expect(dialog()).toHaveAttribute('open');
  });

  it('jumps to a section on its number key, and puts it in the address', () => {
    renderShortcuts();
    const journey = document.getElementById('journey')!;

    press('2');

    expect(journey.scrollIntoView).toHaveBeenCalledOnce();
    expect(window.location.hash).toBe('#journey');
  });

  it('goes to the home page section when the section is not on this page', () => {
    renderShortcuts();
    const assign = vi.fn();
    vi.spyOn(window, 'location', 'get').mockReturnValue({ ...window.location, assign });

    press('4');

    expect(assign).toHaveBeenCalledWith('/#contact');
  });

  it('moves to the next theme on "t" and "T"', () => {
    renderShortcuts();

    // The theme starts on system; the order is light, dark, system.
    press('t');
    expect(localStorage.getItem('themePreference')).toBe('light');
    press('T');
    expect(localStorage.getItem('themePreference')).toBe('dark');
  });

  it('leaves keys alone while the reader types or holds a modifier', () => {
    renderShortcuts();
    const search = screen.getByRole('textbox', { name: 'Search' });

    press('2', {}, search);
    press('2', { ctrlKey: true });
    press('2', { metaKey: true });
    press('?', { altKey: true });

    expect(Element.prototype.scrollIntoView).not.toHaveBeenCalled();
    expect(dialog()).not.toHaveAttribute('open');
  });

  it('can be switched off, and remembers that', () => {
    const { unmount } = renderShortcuts();

    fireEvent.click(screen.getByRole('switch', { hidden: true, name: shortcuts.toggleLabel }));
    press('2');

    expect(Element.prototype.scrollIntoView).not.toHaveBeenCalled();
    expect(localStorage.getItem('shortcutsEnabled')).toBe('off');
    expect(document.body.dataset.shortcuts).toBe('off');

    unmount();
    renderShortcuts();
    expect(screen.getByRole('switch', { hidden: true })).not.toBeChecked();
  });

  it('still works for this visit when storage is unavailable', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    renderShortcuts();
    const toggle = screen.getByRole('switch', { hidden: true });
    expect(toggle).toBeChecked();

    fireEvent.click(toggle);

    expect(toggle).not.toBeChecked();
  });

  it('closes with its close button', () => {
    renderShortcuts();
    press('?');

    fireEvent.click(screen.getByRole('button', { name: 'Close keyboard shortcuts' }));

    expect(dialog()).not.toHaveAttribute('open');
  });
});
