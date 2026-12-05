'use client';

import { useSyncExternalStore } from 'react';
import { openCommandEvent } from '@/utils/site';

const subscribe = () => () => {};

/**
 * The footer's pointer to the command line: the navbar cursor is easy to
 * miss. A click opens it; the shortcut shows only where there is a keyboard.
 * The server renders "ctrl k" and Apple devices swap in "⌘ k" after hydration.
 */
export default function CommandHint() {
  const shortcut = useSyncExternalStore(
    subscribe,
    () => (/Mac|iPhone|iPad/.test(navigator.userAgent) ? '⌘ k' : 'ctrl k'),
    () => 'ctrl k',
  );
  return (
    <button
      type='button'
      onClick={() => window.dispatchEvent(new Event(openCommandEvent))}
      aria-keyshortcuts='Control+K Meta+K'
      className='inline-flex items-center gap-2 py-0.5 font-mono text-sm text-muted-foreground underline decoration-transparent underline-offset-4 transition-[color,text-decoration-color] duration-200 ease-out hover:text-primary hover:decoration-primary'
    >
      <kbd
        aria-hidden
        className='rounded-sm border border-border px-1.5 text-xs pointer-coarse:hidden'
      >
        {shortcut}
      </kbd>
      command line
    </button>
  );
}
