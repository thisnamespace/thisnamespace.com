import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { ThemeProvider } from '../../contexts/ThemeContext';
import Header, { nextTheme } from './Header';

const renderHeader = () =>
  render(
    <ThemeProvider>
      <Header />
    </ThemeProvider>
  );

describe('nextTheme', () => {
  it('goes light, dark, system and round again', () => {
    expect(nextTheme('light')).toBe('dark');
    expect(nextTheme('dark')).toBe('system');
    expect(nextTheme('system')).toBe('light');
  });
});

describe('Header', () => {
  it('names the current theme and the next one on the theme button', () => {
    localStorage.clear();
    renderHeader();
    const button = screen.getByTestId('theme-button');

    expect(button).toHaveAccessibleName('Theme: match system. Switch to light.');

    fireEvent.click(button);
    expect(button).toHaveAccessibleName('Theme: light. Switch to dark.');
    expect(button).toHaveAttribute('data-theme-setting', 'light');
  });

  it('opens the menu, and closes it from its button or when a link is chosen', () => {
    renderHeader();
    const menu = document.querySelector<HTMLDialogElement>('dialog[aria-label="Menu"]')!;

    fireEvent.click(screen.getByTestId('menu-button'));
    expect(menu).toHaveAttribute('open');

    fireEvent.click(
      within(menu).getByRole('button', { hidden: true, name: 'Close navigation menu' })
    );
    expect(menu).not.toHaveAttribute('open');

    fireEvent.click(screen.getByTestId('menu-button'));
    fireEvent.click(within(menu).getByRole('link', { hidden: true, name: 'Journey' }));
    expect(menu).not.toHaveAttribute('open');
  });

  it('links each section on the home page from the main and the menu navigation', () => {
    renderHeader();

    for (const name of ['Main', 'Main, mobile']) {
      const nav = screen.getByRole('navigation', { hidden: true, name });
      expect(
        within(nav)
          .getAllByRole('link', { hidden: true })
          .map((link) => link.getAttribute('href'))
      ).toEqual(['/#interests', '/#journey', '/#experience', '/#contact']);
    }
  });
});
