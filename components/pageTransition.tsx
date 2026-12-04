'use client';

import { usePathname } from 'next/navigation';
import { ViewTransition } from 'react';

/**
 * Route change: the new page fades in (globals.css, page-in). The old page
 * leaves at once — a crossfade doubles text-heavy pages. Keyed on the path so
 * every navigation, nested ones included, is an enter. Spinner → page swaps
 * inside the route do not animate (default='none').
 */
export default function PageTransition({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  return (
    <ViewTransition key={pathname} enter='page-in' exit='none' default='none'>
      {children}
    </ViewTransition>
  );
}
