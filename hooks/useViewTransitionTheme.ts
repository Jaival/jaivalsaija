'use client';

import { useTheme } from 'next-themes';
import { useCallback, useRef } from 'react';
import { flushSync } from 'react-dom';
import { syncThemeColor } from '@/utils/theme';

/** Matches --ease-out in globals.css: the reveal answers a click. */
const EASE_OUT = 'cubic-bezier(0.23, 1, 0.32, 1)';

export function useViewTransitionTheme() {
  // `resolvedTheme`, not `theme` — when the stored theme is `system`, `theme`
  // is the literal string 'system' and the toggle would jump the wrong way.
  const { resolvedTheme, setTheme } = useTheme();
  const buttonRef = useRef<HTMLButtonElement>(null);

  const toggleTheme = useCallback(async () => {
    const targetTheme = resolvedTheme === 'dark' ? 'light' : 'dark';
    const button = buttonRef.current;

    const canAnimate =
      button &&
      'startViewTransition' in document &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!canAnimate) {
      setTheme(targetTheme);
      syncThemeColor(targetTheme);
      return;
    }

    const rect = button.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;

    // Radius that reaches the furthest viewport corner from the button.
    const maxRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y),
    );

    const transition = (
      document as Document & {
        startViewTransition: (cb: () => void) => { ready: Promise<void> };
      }
    ).startViewTransition(() => {
      flushSync(() => {
        setTheme(targetTheme);
        syncThemeColor(targetTheme);
      });
    });

    await transition.ready;

    // Circular reveal: the new theme wipes out from the button that caused it.
    document.documentElement.animate(
      {
        clipPath: [
          `circle(0px at ${x}px ${y}px)`,
          `circle(${maxRadius}px at ${x}px ${y}px)`,
        ],
      },
      {
        duration: 400,
        easing: EASE_OUT,
        pseudoElement: '::view-transition-new(root)',
      },
    );
  }, [resolvedTheme, setTheme]);

  return {
    toggleTheme,
    buttonRef,
    currentTheme: resolvedTheme,
  };
}
