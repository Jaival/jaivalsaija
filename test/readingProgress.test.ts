import { describe, expect, test } from 'bun:test';
import { readingPercent } from '../hooks/useReadingProgress';

describe('readingPercent', () => {
  test('0 at the top of the article, 100 once its end is in view', () => {
    // A 3000 px article in an 800 px viewport scrolls 2200 px.
    expect(readingPercent(80, 3000, 800)).toBe(0);
    expect(readingPercent(0, 3000, 800)).toBe(0);
    expect(readingPercent(-1100, 3000, 800)).toBe(50);
    expect(readingPercent(-2200, 3000, 800)).toBe(100);
    expect(readingPercent(-2600, 3000, 800)).toBe(100);
  });

  test('an article shorter than the viewport is read', () => {
    expect(readingPercent(100, 600, 800)).toBe(100);
  });
});
