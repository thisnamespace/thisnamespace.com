import { describe, expect, it } from 'vitest';
import { toSentences } from './sentences';

describe('toSentences', () => {
  it('splits at each full stop and trims the space between', () => {
    expect(toSentences('Fast, clear products. AI adopted on purpose.')).toEqual([
      'Fast, clear products.',
      'AI adopted on purpose.',
    ]);
  });

  it('treats question and exclamation marks as ends, and keeps a run of them together', () => {
    expect(toSentences('Why? Because! Really?!  Yes...')).toEqual([
      'Why?',
      'Because!',
      'Really?!',
      'Yes...',
    ]);
  });

  it('keeps text after the last mark', () => {
    expect(toSentences('One. Two')).toEqual(['One.', 'Two']);
  });

  it('returns the text whole when it has no marks', () => {
    expect(toSentences('No marks here')).toEqual(['No marks here']);
  });

  it('returns the text as it is when there is nothing to split', () => {
    expect(toSentences('')).toEqual(['']);
    expect(toSentences('   ')).toEqual(['   ']);
  });

  it('handles a long run without a mark in one pass', () => {
    const long = 'a'.repeat(100_000);
    const started = performance.now();

    expect(toSentences(long)).toEqual([long]);
    expect(performance.now() - started).toBeLessThan(200);
  });
});
