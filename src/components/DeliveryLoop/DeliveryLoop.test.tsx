import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { loopIntro, loopStages } from '../../data/content';
import DeliveryLoop from './DeliveryLoop';

const STEP = 1000;

const renderLoop = () => render(<DeliveryLoop {...loopIntro} stages={loopStages} stepMs={STEP} />);

const stage = (id: string) => screen.getByTestId(`loop-stage-${id}`);
const run = () => screen.getByTestId('loop-run');
const status = () => screen.getByRole('status');
const wait = (ms: number) => act(() => vi.advanceTimersByTime(ms));

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

describe('DeliveryLoop', () => {
  it('starts with every stage closed', () => {
    renderLoop();

    for (const { id } of loopStages) {
      expect(stage(id)).toHaveAttribute('aria-expanded', 'false');
    }
    expect(run()).toHaveTextContent(loopIntro.runLabel);
  });

  it('opens a stage to show its detail, and closes it on a second press', () => {
    renderLoop();
    const [first] = loopStages;

    fireEvent.click(stage(first.id));
    expect(stage(first.id)).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText(first.detail)).toBeInTheDocument();

    fireEvent.click(stage(first.id));
    expect(stage(first.id)).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByText(first.detail)).not.toBeInTheDocument();
  });

  it('runs through each stage in turn, announcing it, then offers to run again', () => {
    renderLoop();

    fireEvent.click(run());
    expect(run()).toHaveTextContent(loopIntro.stopLabel);

    for (const { id, name } of loopStages) {
      expect(stage(id)).toHaveAttribute('aria-expanded', 'true');
      expect(status()).toHaveTextContent(name);
      wait(STEP);
    }

    expect(status()).toHaveTextContent('');
    expect(run()).toHaveTextContent(loopIntro.rerunLabel);
    expect(screen.getByText(loopIntro.closing)).toHaveClass('is-done');
  });

  it('stops where it is when stopped', () => {
    renderLoop();
    fireEvent.click(run());
    wait(STEP);

    fireEvent.click(run());
    wait(STEP * 3);

    expect(stage(loopStages[1].id)).toHaveAttribute('aria-expanded', 'true');
    expect(run()).toHaveTextContent(loopIntro.runLabel);
  });

  it('stops running when the reader opens a stage themselves', () => {
    renderLoop();
    fireEvent.click(run());

    fireEvent.click(stage(loopStages[2].id));
    wait(STEP * 3);

    expect(stage(loopStages[2].id)).toHaveAttribute('aria-expanded', 'true');
    expect(status()).toHaveTextContent('');
  });
});
