'use client';

import Link from 'next/link';
import { useSyncExternalStore } from 'react';
import { mutedLink } from '@/utils/buttons';
import { closestPath } from '@/utils/closestPath';

const subscribe = () => () => {};

/**
 * The path that wasn't found. The 404 page is prerendered once, so the
 * server can't know the path; it prints "…" and the browser fills in the
 * real one after hydration, with no mismatch.
 */
export default function MissingPath() {
  return useSyncExternalStore(
    subscribe,
    () => window.location.pathname,
    () => '…',
  );
}

/**
 * The shell's suggestion under the error: the nearest known path to the
 * one typed, as a link. Nothing on the server or when no path is close.
 */
export function DidYouMean({ paths }: { paths: string[] }) {
  const path = useSyncExternalStore(
    subscribe,
    () => window.location.pathname,
    () => undefined,
  );
  const suggestion = path && closestPath(path, paths);
  if (!suggestion) {
    return null;
  }
  return (
    <p className='font-mono text-sm text-muted-foreground break-words'>
      did you mean:{' '}
      <Link href={suggestion} className={mutedLink}>
        {suggestion}
      </Link>
    </p>
  );
}
