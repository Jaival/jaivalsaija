'use client';

import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
} from 'framer-motion';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { durations, easeOut, spring } from '@/utils/animations';
import type { BlogEntry } from '@/utils/commands';
import { navigationItems, openCommandEvent } from '@/utils/site';
import { Cursor } from '@/components/pipeline';
import { useReadingProgress } from '../hooks/useReadingProgress';
import { useViewTransitionTheme } from '../hooks/useViewTransitionTheme';

/** Active on the page itself and anything nested under it (/blog/<slug>). */
const isActivePath = (pathName: string, href: string) =>
  pathName === href || pathName.startsWith(`${href}/`);

// Loaded on first open only: most visits never use it.
const CommandBar = dynamic(() => import('@/components/commandBar'), {
  ssr: false,
});

/**
 * The page's path as a shell would show it, with nav labels in place of the
 * routes: /aboutme is `~/about`, /blog/x is `~/blog/x`, home is `~`.
 */
function promptPath(pathName: string) {
  const item = navigationItems.find(({ href }) => isActivePath(pathName, href));
  const path = item
    ? `/${item.label}${pathName.slice(item.href.length)}`
    : pathName;
  return path === '/' ? '~' : `~${path}`;
}

/**
 * The `jaival@saija:~/projects$` prompt that is the logo: the path of the
 * page you are on. A long path loses its end to an ellipsis first. On a post
 * the path ends in how far you have read: `~/blog/<slug> 42%`.
 */
function Prompt() {
  const pathName = usePathname();
  const onPost =
    pathName.startsWith('/blog/') && !pathName.startsWith('/blog/series/');
  const percent = useReadingProgress(onPost, pathName);
  const punctuation = 'shrink-0 font-normal text-muted-foreground';
  return (
    <span className='flex min-w-0 items-baseline font-mono text-base font-bold text-primary'>
      <span className='shrink-0'>jaival</span>
      <span className={punctuation}>@</span>
      <span className='shrink-0'>saija</span>
      <span className={punctuation}>:</span>
      <span className='min-w-0 truncate font-normal text-foreground'>
        {promptPath(pathName)}
      </span>
      {percent !== null && (
        // Fixed width: the `$` and cursor stay put as the number grows.
        // Hidden on phones so the route path stays legible.
        <span className='ml-1.5 hidden w-[4ch] shrink-0 text-right font-normal text-muted-foreground sm:inline-block'>
          {percent}%
        </span>
      )}
      <span className={punctuation}>$</span>
    </span>
  );
}

/**
 * After the prompt: `cd <page>` while a nav link is hovered or focused, then
 * the block cursor. A click opens the command line, as Ctrl/⌘ K does.
 */
function CursorButton({
  preview,
  onOpen,
}: {
  preview: string | null;
  onOpen: () => void;
}) {
  return (
    <button
      type='button'
      onClick={onOpen}
      aria-label='Open command line'
      aria-keyshortcuts='Control+K Meta+K'
      title='Command line (Ctrl K)'
      className='group flex min-w-6 shrink-0 items-baseline rounded-sm py-2 pr-2 font-mono text-base'
    >
      {preview && (
        <span className='ml-2 text-muted-foreground'>cd {preview}</span>
      )}
      <span className='transition-opacity duration-200 ease-out group-hover:opacity-70'>
        <Cursor />
      </span>
    </button>
  );
}

/**
 * Desktop nav link. Hover is colour only — these are hit dozens of times per
 * visit, so anything that moves gets tiring fast. The active underline is the
 * one exception (see DesktopNav).
 */
function NavLink({
  href,
  label,
  onPreview,
}: {
  href: string;
  label: string;
  onPreview: (label: string | null) => void;
}) {
  const pathName = usePathname();
  const isActive = isActivePath(pathName, href);
  // No `cd` to the page you are already on.
  const show = () => onPreview(isActive ? null : label);
  const hide = () => onPreview(null);

  return (
    <Link
      href={href}
      aria-current={isActive ? 'page' : undefined}
      onMouseEnter={show}
      onMouseLeave={hide}
      onFocus={show}
      onBlur={hide}
      className={`relative min-w-6 py-2 text-center font-mono text-sm transition-colors duration-200 ease-out ${
        isActive ? 'text-primary' : 'text-muted-foreground hover:text-primary'
      }`}
    >
      {label}
    </Link>
  );
}

/**
 * Desktop links plus the active underline, which slides between items to show
 * where you landed. One element, moved with x / scaleX measured from the
 * links. Not a shared layoutId: framer measures those in page coordinates, so
 * in this sticky bar a navigation that reset the scroll made the line fly in
 * from far below.
 */
function DesktopNav({
  onPreview,
}: {
  onPreview: (label: string | null) => void;
}) {
  const pathName = usePathname();
  const listRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const x = useMotionValue(0);
  const scaleX = useMotionValue(0);
  const opacity = useMotionValue(0);

  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) {
      return;
    }
    // Slide only from one active link to another; otherwise place it.
    const place = (slide: boolean) => {
      const active = list.querySelector<HTMLElement>('[aria-current="page"]');
      if (!active) {
        opacity.set(0);
        return;
      }
      // Rects, not offsetLeft/Width: those round to whole pixels.
      const link = active.getBoundingClientRect();
      const left = link.left - list.getBoundingClientRect().left;
      if (slide && opacity.get() === 1 && !reduceMotion) {
        animate(x, left, spring);
        animate(scaleX, link.width, spring);
      } else {
        x.set(left);
        scaleX.set(link.width);
      }
      opacity.set(1);
    };
    place(true);
    // Web fonts and the lg gap change the link widths: follow without sliding.
    // The first callback fires on observe; skip it so the slide survives.
    let first = true;
    const observer = new ResizeObserver(() => {
      if (first) {
        first = false;
        return;
      }
      place(false);
    });
    observer.observe(list);
    return () => observer.disconnect();
  }, [pathName, reduceMotion, x, scaleX, opacity]);

  return (
    <div
      ref={listRef}
      className='relative hidden md:flex md:items-center gap-5 lg:gap-6'
    >
      {navigationItems.map(item => (
        <NavLink
          key={item.href}
          href={item.href}
          label={item.label}
          onPreview={onPreview}
        />
      ))}
      <motion.span
        aria-hidden
        style={{ x, scaleX, opacity }}
        className='pointer-events-none absolute bottom-1 left-0 h-0.5 w-px origin-left bg-primary'
      />
    </div>
  );
}

const iconClass = 'w-full h-full text-muted-foreground';

const SunIcon = () => (
  <svg
    xmlns='http://www.w3.org/2000/svg'
    viewBox='0 0 24 24'
    fill='none'
    stroke='currentColor'
    className={iconClass}
    aria-hidden='true'
  >
    <path
      strokeLinecap='round'
      strokeLinejoin='round'
      strokeWidth={2}
      d='M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z'
    />
  </svg>
);

const MoonIcon = () => (
  <svg
    xmlns='http://www.w3.org/2000/svg'
    viewBox='0 0 24 24'
    fill='none'
    stroke='currentColor'
    className={iconClass}
    aria-hidden='true'
  >
    <path
      strokeLinecap='round'
      strokeLinejoin='round'
      strokeWidth={2}
      d='M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z'
    />
  </svg>
);

const squareButton =
  'relative size-10 p-2 rounded-md border border-border transition-[background-color,scale] duration-[160ms] ease-out hover:bg-muted active:scale-[0.94]';

function ThemeToggle() {
  const { toggleTheme, buttonRef } = useViewTransitionTheme();

  return (
    <button
      ref={buttonRef}
      aria-label='Toggle Dark Mode'
      type='button'
      className={squareButton}
      onClick={toggleTheme}
    >
      {/* Both icons are in the DOM; the theme class crossfades between
          them. Doing this in CSS means the correct icon is painted on the
          server, with no post-hydration flash. */}
      <span className='absolute inset-2 block transition-[opacity,scale,filter] duration-200 ease-out opacity-0 scale-75 blur-[3px] dark:opacity-100 dark:scale-100 dark:blur-none'>
        <SunIcon />
      </span>
      <span className='absolute inset-2 block transition-[opacity,scale,filter] duration-200 ease-out opacity-100 scale-100 blur-none dark:opacity-0 dark:scale-75 dark:blur-[3px]'>
        <MoonIcon />
      </span>
    </button>
  );
}

function MobileMenuButton({
  isOpen,
  onToggle,
}: {
  isOpen: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type='button'
      className={`${squareButton} md:hidden`}
      onClick={onToggle}
      aria-expanded={isOpen}
      aria-label='Toggle mobile menu'
    >
      <svg
        xmlns='http://www.w3.org/2000/svg'
        className='absolute inset-2 w-6 h-6 text-muted-foreground'
        fill='none'
        viewBox='0 0 24 24'
        stroke='currentColor'
        aria-hidden='true'
      >
        {/* The path itself is the state: bars morph into the X. The static
            `d` is what renders on the server; framer takes over after that. */}
        <motion.path
          strokeLinecap='round'
          strokeLinejoin='round'
          strokeWidth={2}
          d='M4 6h16M4 12h16M4 18h16'
          initial={false}
          animate={{
            d: isOpen ? 'M6 18L18 6M6 6l12 12' : 'M4 6h16M4 12h16M4 18h16',
          }}
          transition={{ duration: durations.fast, ease: easeOut }}
        />
      </svg>
    </button>
  );
}

export default function Navbar({ posts }: { posts: BlogEntry[] }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  // The nav link under the pointer or focus, shown as `cd <label>`.
  const [preview, setPreview] = useState<string | null>(null);
  const [commandOpen, setCommandOpen] = useState(false);
  // Mounted on first open, then kept, so its history survives a close.
  const [commandLoaded, setCommandLoaded] = useState(false);
  const openCommand = () => {
    setCommandLoaded(true);
    setCommandOpen(true);
  };
  const pathName = usePathname();

  // Close on route change — the menu must never outlive the page it opened on.
  // Adjusted during render rather than in an effect, so the menu is already
  // gone in the same commit that paints the new route.
  const [renderedPath, setRenderedPath] = useState(pathName);
  if (renderedPath !== pathName) {
    setRenderedPath(pathName);
    setMobileMenuOpen(false);
    // The `cd` ran: the path now says where you are.
    setPreview(null);
  }

  // Ctrl/⌘ K opens the command line from anywhere, as in most dev tools;
  // so does the footer hint, by event.
  useEffect(() => {
    const open = () => {
      setCommandLoaded(true);
      setCommandOpen(true);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        open();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener(openCommandEvent, open);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener(openCommandEvent, open);
    };
  }, []);

  // Escape closes it, like every other dismissible overlay.
  useEffect(() => {
    if (!mobileMenuOpen) {
      return;
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen]);

  return (
    // Chrome seen on every page view: no entrance animation. A solid bar
    // with a rule under it, like the top of a terminal window.
    <div className='sticky top-0 z-50 border-b border-border bg-background'>
      <nav aria-label='Main' className='relative'>
        <div className='flex items-center justify-between gap-4 max-w-4xl px-4 md:px-8 py-3 mx-auto'>
          <div className='flex min-w-0 items-baseline'>
            <Link
              href='/'
              aria-label='Jaival Saija, home'
              className='min-w-0 rounded-sm'
            >
              <Prompt />
            </Link>
            <CursorButton preview={preview} onOpen={openCommand} />
          </div>

          <div className='flex shrink-0 items-center gap-6'>
            <DesktopNav onPreview={setPreview} />

            <div className='flex items-center gap-3'>
              <ThemeToggle />
              <MobileMenuButton
                isOpen={mobileMenuOpen}
                onToggle={() => setMobileMenuOpen(open => !open)}
              />
            </div>
          </div>
        </div>

        {/* Mobile menu: absolutely positioned so opening it never pushes the
            page down, and scaled from the top-right so it reads as coming out
            of the button that opened it. Same lowercase mono links as the
            desktop bar, active one underlined. */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              className='md:hidden absolute left-4 right-4 top-full mt-2 origin-top-right'
              initial={{ opacity: 0, scale: 0.96, y: -8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: -8 }}
              transition={{ duration: durations.fast, ease: easeOut }}
            >
              <div className='flex flex-col p-2 bg-background rounded-md border border-border'>
                {navigationItems.map((item, index) => {
                  const isActive = isActivePath(pathName, item.href);
                  return (
                    <motion.div
                      key={item.href}
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: durations.fast,
                        ease: easeOut,
                        delay: index * 0.03,
                      }}
                    >
                      <Link
                        href={item.href}
                        aria-current={isActive ? 'page' : undefined}
                        className={`flex py-3 px-3 rounded-md font-mono text-base transition-[color,background-color,scale] duration-200 ease-out active:scale-[0.98] ${
                          isActive
                            ? 'text-primary underline decoration-2 underline-offset-[6px]'
                            : 'text-muted-foreground hover:text-primary hover:bg-muted'
                        }`}
                        onClick={() => setMobileMenuOpen(false)}
                      >
                        {item.label}
                      </Link>
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>
      {commandLoaded && (
        <CommandBar
          open={commandOpen}
          onClose={() => setCommandOpen(false)}
          posts={posts}
        />
      )}
    </div>
  );
}
