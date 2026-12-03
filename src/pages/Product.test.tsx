import { describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import type { ProductPage } from '../types';
import { productPages } from '../data/content';
import Product from './Product';

const page: ProductPage = {
  path: '/example',
  title: 'Example',
  metaTitle: 'Example | Michael Day',
  description: 'An example page.',
  lead: 'What it is, in one line.',
  sections: [
    { id: 'why', title: 'Why', body: 'Because it helps.' },
    {
      id: 'steps',
      title: 'Steps',
      ordered: true,
      items: [
        {
          id: 'one',
          text: 'Install it.',
          links: [{ label: 'Marketplace', href: 'https://example.com/install' }],
        },
        { id: 'two', text: 'Run it.' },
      ],
    },
    {
      id: 'notes',
      title: 'Notes',
      items: [{ id: 'a', text: 'A note.' }],
      links: [{ label: 'Source', href: 'https://example.com/src' }],
    },
  ],
};

describe('Product', () => {
  it('shows the title, lead and a labelled section for each part', () => {
    render(<Product page={page} />);

    expect(screen.getByRole('heading', { level: 1, name: 'Example' })).toBeInTheDocument();
    expect(screen.getByText('What it is, in one line.')).toBeInTheDocument();
    for (const name of ['Why', 'Steps', 'Notes']) {
      expect(screen.getByRole('region', { name })).toBeInTheDocument();
    }
    expect(
      within(screen.getByRole('region', { name: 'Why' })).getByText('Because it helps.')
    ).toBeInTheDocument();
  });

  it('numbers ordered lists and bullets the rest', () => {
    render(<Product page={page} />);

    expect(screen.getByTestId('steps-list').tagName).toBe('OL');
    expect(screen.getByTestId('notes-list').tagName).toBe('UL');
  });

  it('opens outside links in a new tab without passing on the page', () => {
    render(<Product page={page} />);

    for (const name of ['Marketplace', 'Source']) {
      const link = screen.getByRole('link', { name });
      expect(link).toHaveAttribute('target', '_blank');
      expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    }
  });

  it('renders every real project page with one main heading', () => {
    for (const real of productPages) {
      const { unmount } = render(<Product page={real} />);
      expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
      unmount();
    }
  });
});
