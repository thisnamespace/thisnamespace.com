import type { Meta, StoryObj } from '@storybook/react';
import Clients from './Clients';
import { clients } from '../../data/content';

const meta = {
  title: 'Components/Features/Clients',
  component: Clients,
  parameters: { layout: 'fullscreen' },
  tags: ['autodocs'],
  args: { title: clients.title, body: clients.body, groups: clients.groups },
} satisfies Meta<typeof Clients>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** Edge case: one short group should not leave the section looking broken. */
export const OneShortGroup: Story = {
  args: { groups: [{ ...clients.groups[0], names: clients.groups[0].names.slice(0, 1) }] },
};
