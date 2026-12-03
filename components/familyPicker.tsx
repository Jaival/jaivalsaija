'use client';

import { useEffect, useSyncExternalStore } from 'react';
import {
  currentFamily,
  families,
  setFamily,
  syncThemeColor,
} from '@/utils/theme';

// The family lives on <html> (data-family), set before paint by the script in
// app/layout.tsx. Watching the attribute keeps this row in step with it.
function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-family'],
  });
  return () => observer.disconnect();
}

/** The `~/.theme` row in the footer: one button per colour family. */
export default function FamilyPicker() {
  // null on the server: no button is marked until the client knows the family.
  const active = useSyncExternalStore(subscribe, currentFamily, () => null);

  // Some routes (blog posts) add a second pair of Amber theme-color tags
  // after hydration and on client navigations, behind the ones the head
  // script fixed. Browsers use the first match, but keep every tag on the
  // current family. syncThemeColor only edits attributes, so no loop.
  useEffect(() => {
    syncThemeColor();
    const observer = new MutationObserver(() => syncThemeColor());
    observer.observe(document.head, { childList: true });
    return () => observer.disconnect();
  }, []);

  return (
    <div
      role='group'
      aria-label='Colour theme'
      className='flex flex-wrap items-center gap-x-3 gap-y-2 font-mono text-sm text-muted-foreground'
    >
      <span aria-hidden>~/.theme</span>
      {families.map((family, i) => (
        <span key={family} className='flex items-center gap-x-3'>
          {i > 0 && <span aria-hidden>·</span>}
          <button
            type='button'
            aria-pressed={active === family}
            onClick={() => setFamily(family)}
            className='py-0.5 underline decoration-transparent underline-offset-4 transition-[color,text-decoration-color] duration-200 ease-out hover:text-primary hover:decoration-primary aria-pressed:text-primary'
          >
            {family}
          </button>
        </span>
      ))}
    </div>
  );
}
