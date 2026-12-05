'use client';

import { useEffect, useState } from 'react';

/**
 * How far through an element the reader is, 0-100: 0 with its top at the top
 * of the viewport, 100 once its bottom is in view. An element shorter than the
 * viewport is read once it is on screen.
 */
export function readingPercent(top: number, height: number, viewport: number) {
  const scrollable = height - viewport;
  if (scrollable <= 0) {
    return 100;
  }
  const share = Math.min(Math.max(-top / scrollable, 0), 1);
  return Math.round(share * 100);
}

/**
 * The reading progress through the page's `<main> <article>`, or null while
 * `active` is false or there is no article. Text for the navbar prompt only:
 * it updates once per frame at most and never animates.
 */
export function useReadingProgress(active: boolean, key: string) {
  const [percent, setPercent] = useState<number | null>(null);

  useEffect(() => {
    if (!active) {
      return;
    }
    const article = document.querySelector('main article');
    if (!article) {
      return;
    }
    let frame = 0;
    const update = () => {
      frame = 0;
      const { top, height } = article.getBoundingClientRect();
      setPercent(readingPercent(top, height, window.innerHeight));
    };
    const schedule = () => {
      frame ||= requestAnimationFrame(update);
    };
    schedule();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    // Images and fonts change the article's height after load.
    const observer = new ResizeObserver(schedule);
    observer.observe(article);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      observer.disconnect();
      setPercent(null);
    };
  }, [active, key]);

  return active ? percent : null;
}
