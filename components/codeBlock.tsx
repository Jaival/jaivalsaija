'use client';

import {
  useEffect,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
} from 'react';

const labels = {
  idle: 'copy',
  copied: 'copied',
  failed: 'copy failed',
};

/**
 * A post's fenced code block with a `$ copy` button in its corner. On a
 * device with hover the button shows while the block is hovered or the button
 * is focused; on touch it is always there.
 */
export default function CodeBlock(props: ComponentPropsWithoutRef<'pre'>) {
  const pre = useRef<HTMLPreElement>(null);
  const [state, setState] = useState<keyof typeof labels>('idle');

  // Back to `copy` after a moment, like a shell prompt after the output.
  useEffect(() => {
    if (state === 'idle') {
      return;
    }
    const timer = setTimeout(() => setState('idle'), 2000);
    return () => clearTimeout(timer);
  }, [state]);

  const copy = () => {
    navigator.clipboard
      .writeText(pre.current?.textContent ?? '')
      .then(() => setState('copied'))
      // No clipboard (an insecure context, a denied permission): say so.
      .catch(() => setState('failed'));
  };

  return (
    <div className='group relative my-6'>
      <pre
        ref={pre}
        className='overflow-x-auto rounded-md border border-border bg-muted/60 py-4 text-sm leading-relaxed'
        {...props}
      />
      <button
        type='button'
        onClick={copy}
        aria-label='Copy code'
        className='absolute top-2 right-2 rounded-sm border border-border bg-background px-2 py-0.5 font-mono text-sm text-muted-foreground transition-[color,opacity] duration-200 ease-out hover:text-primary [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100 [@media(hover:hover)]:focus-visible:opacity-100'
      >
        <span aria-hidden className='text-primary'>
          ${' '}
        </span>
        {labels[state]}
      </button>
      {/* The button keeps its name; this tells a screen reader what happened. */}
      <span role='status' className='sr-only'>
        {state === 'idle' ? '' : `Code ${labels[state]}`}
      </span>
    </div>
  );
}
