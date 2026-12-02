import type { Meta, StoryObj } from '@storybook/react';
import { expect, within } from '@storybook/test';
import Built from './Built';
import { built } from '../../data/content';

const meta = {
  title: 'Components/Features/Built',
  component: Built,
  parameters: { layout: 'fullscreen' },
  tags: ['autodocs'],
  args: { title: built.title, items: built.items },
} satisfies Meta<typeof Built>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const list = within(within(canvasElement).getByTestId('built-list'));
    await expect(list.getAllByRole('listitem')).toHaveLength(built.items.length);
    // Links to other sites open in a new tab; a project's own page on this site does not.
    const links = list.getAllByRole('link');
    const external = links.filter((a) => a.getAttribute('href')?.startsWith('https://'));
    await Promise.all(
      external.map((link) => expect(link).toHaveAttribute('rel', 'noopener noreferrer'))
    );
    const own = links.find((a) => a.getAttribute('href') === '/retro-ledger');
    await expect(own).toBeDefined();
    await expect(own).not.toHaveAttribute('target');
  },
};

/** Edge case: one project should not stretch across both columns awkwardly. */
export const OneItem: Story = {
  args: { items: built.items.slice(0, 1) },
};

export const Mobile: Story = {
  parameters: { viewport: { defaultViewport: 'mobile1' } },
};
