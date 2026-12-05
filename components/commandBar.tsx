'use client';

import { useTheme } from 'next-themes';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { switchFamily } from '@/components/familyPicker';
import {
  complete,
  run,
  type Action,
  type BlogEntry,
  type Line,
} from '@/utils/commands';
import { syncThemeColor } from '@/utils/theme';
import userData from '@/utils/data';

const tone = {
  muted: 'text-muted-foreground',
  ok: 'text-success',
  error: 'text-destructive',
};

interface Entry {
  input: string;
  lines: Line[];
}

/**
 * The command line behind the navbar cursor (and Ctrl/⌘ K). A modal
 * <dialog>: the browser traps focus, closes it on Esc and puts focus back on
 * the button that opened it. The navbar loads this file on first open only.
 */
export default function CommandBar({
  open,
  onClose,
  posts,
}: {
  open: boolean;
  onClose: () => void;
  /** Every post, newest first, for `ls blog` and `cd blog/<slug>`. */
  posts: BlogEntry[];
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const { setTheme } = useTheme();
  const [value, setValue] = useState('');
  const [entries, setEntries] = useState<Entry[]>([]);
  // Commands run, newest last, and where ↑/↓ is in them.
  const [history, setHistory] = useState<string[]>([]);
  const [back, setBack] = useState(0);

  useEffect(() => {
    const element = dialog.current;
    if (open && !element?.open) {
      element?.showModal();
    } else if (!open && element?.open) {
      element.close();
    }
  }, [open]);

  // Keep the newest output in view.
  useEffect(() => {
    log.current?.scrollTo({ top: log.current.scrollHeight });
  }, [entries]);

  const act = (action: Action) => {
    switch (action.type) {
      case 'navigate':
        router.push(action.href);
        onClose();
        break;
      case 'download': {
        const link = document.createElement('a');
        link.href = action.href;
        link.download = action.filename;
        link.click();
        break;
      }
      case 'mail': {
        const subject = action.subject
          ? `?subject=${encodeURIComponent(action.subject)}`
          : '';
        window.location.href = `mailto:${userData.email}${subject}`;
        break;
      }
      case 'family':
        void switchFamily(action.family);
        break;
      case 'mode':
        setTheme(action.mode);
        syncThemeColor(action.mode);
        break;
      case 'clear':
        setEntries([]);
        break;
      case 'close':
        onClose();
        break;
    }
  };

  const submit = () => {
    const { lines, action } = run(value, posts);
    if (value.trim()) {
      setHistory(previous => [...previous, value.trim()]);
    }
    setBack(0);
    // Keep the screen short: the last 20 commands.
    setEntries(previous => [...previous.slice(-19), { input: value, lines }]);
    setValue('');
    if (action) {
      act(action);
    }
  };

  const recall = (step: 1 | -1) => {
    const next = Math.min(Math.max(back + step, 0), history.length);
    setBack(next);
    setValue(next === 0 ? '' : history[history.length - next]);
  };

  return (
    <dialog
      ref={dialog}
      aria-label='Command line'
      onClose={onClose}
      // A click on the backdrop lands on the dialog itself: close.
      onClick={event => event.target === dialog.current && onClose()}
      className='fixed inset-x-0 top-20 bottom-auto mx-auto my-0 w-[calc(100%-2rem)] max-w-3xl rounded-md border border-border bg-background p-0 font-mono text-sm text-foreground backdrop:bg-background/70'
    >
      <div
        ref={log}
        aria-live='polite'
        className='max-h-[55svh] space-y-3 overflow-y-auto p-4'
      >
        <p className='text-muted-foreground'>
          Type <span className='text-foreground'>help</span>. Tab completes, ↑
          recalls, Esc closes.
        </p>
        {entries.map((entry, index) => (
          <div key={index}>
            <p className='break-words'>
              <span aria-hidden className='text-primary'>
                ${' '}
              </span>
              {entry.input}
            </p>
            {entry.lines.map((line, i) => (
              <pre
                key={i}
                className={`whitespace-pre-wrap break-words ${line.tone ? tone[line.tone] : ''}`}
              >
                {line.href ? (
                  <a
                    href={line.href}
                    target={line.href.startsWith('http') ? '_blank' : undefined}
                    rel='noopener noreferrer'
                    className='underline decoration-border underline-offset-4 transition-colors duration-200 ease-out hover:text-primary hover:decoration-primary'
                  >
                    {line.text}
                  </a>
                ) : (
                  line.text
                )}
              </pre>
            ))}
          </div>
        ))}
      </div>
      <form
        className='flex items-center gap-2 border-t border-border px-4 py-3'
        onSubmit={event => {
          event.preventDefault();
          submit();
        }}
      >
        <span aria-hidden className='text-primary'>
          $
        </span>
        <input
          ref={input}
          autoFocus
          value={value}
          onChange={event => setValue(event.target.value)}
          onKeyDown={event => {
            if (event.key === 'Tab') {
              event.preventDefault();
              setValue(complete(value, posts));
            } else if (event.key === 'ArrowUp') {
              event.preventDefault();
              recall(1);
            } else if (event.key === 'ArrowDown') {
              event.preventDefault();
              recall(-1);
            }
          }}
          aria-label='Command'
          autoComplete='off'
          autoCapitalize='off'
          spellCheck={false}
          // 16 px: iOS zooms into smaller inputs on focus.
          className='min-w-0 flex-1 bg-transparent text-base text-foreground caret-primary outline-none'
        />
      </form>
    </dialog>
  );
}
