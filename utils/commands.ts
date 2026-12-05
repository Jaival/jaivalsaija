import { families, type Family } from '@/utils/theme';
import { navigationItems } from '@/utils/site';
import userData from '@/utils/data';
import { postPath } from '@/utils/blog/paths';

// The navbar command line: a parser from typed text to printed lines and one
// side effect for the bar to run. Pure, so the tests run it without a DOM.
// Every command does something a link on the site already does.

/** A printed line; with `href` it is a link. */
export interface Line {
  text: string;
  href?: string;
  tone?: 'muted' | 'ok' | 'error';
}

export type Action =
  | { type: 'navigate'; href: string }
  | { type: 'download'; href: string; filename: string }
  | { type: 'mail'; subject?: string }
  | { type: 'family'; family: Family }
  | { type: 'mode'; mode: 'light' | 'dark' }
  | { type: 'clear' }
  | { type: 'close' };

export interface Result {
  lines: Line[];
  action?: Action;
}

/**
 * A post as the command line knows it. The layout passes this small list in,
 * newest first, so the bar never loads the MDX.
 */
export interface BlogEntry {
  slug: string;
  title: string;
  date: string;
}

/** Every page `cd` knows, by the name the prompt shows. */
const pages: Record<string, string> = {
  ...Object.fromEntries(navigationItems.map(item => [item.label, item.href])),
  site: '/site',
};

const modes = ['light', 'dark'] as const;

// `sudo` is left out on purpose: it is the one command you find by trying.
const help: [string, string][] = [
  ['cd <page>', `go to a page: ${Object.keys(pages).join(', ')}`],
  ['cd blog/<post>', 'open a post (tab completes)'],
  ['ls', 'list the pages'],
  ['ls blog', 'list every post'],
  ['tail blog', 'the three newest posts'],
  ['open cv', 'download the CV PDF'],
  ['contact', 'email, LinkedIn, GitHub'],
  ['whoami', 'who this site is about'],
  ['theme <name>', [...families, ...modes].join(', ')],
  ['clear', 'clear the screen'],
  ['exit', 'close this (or Esc)'],
];

/** The names tab completes, first word then argument. */
const completions: Record<string, readonly string[]> = {
  cd: Object.keys(pages),
  ls: ['blog'],
  tail: ['blog'],
  open: ['cv'],
  theme: [...families, ...modes],
  sudo: ['hire'],
};
const commandNames = [
  ...new Set(help.map(([usage]) => usage.split(' ')[0])),
  'help',
];

const muted = (text: string): Line => ({ text, tone: 'muted' });
const error = (text: string): Line => ({ text, tone: 'error' });

/** `~/blog/x/`, `/blog/x` and `blog/x` all mean `blog/x`. */
const bare = (path: string) => path.replace(/^~?\/?/, '').replace(/\/$/, '');

/** A post as a linked line: date, then slug or title. */
const postLine = (post: BlogEntry, name: string): Line => ({
  text: `${post.date}  ${name}`,
  href: postPath(post.slug),
});

export function run(input: string, posts: readonly BlogEntry[] = []): Result {
  const [name = '', ...args] = input.trim().split(/\s+/);
  const arg = args.join(' ').toLowerCase();

  switch (name.toLowerCase()) {
    case '':
      return { lines: [] };
    case 'help': {
      const width = Math.max(...help.map(([usage]) => usage.length)) + 2;
      return {
        lines: help.map(([usage, what]) =>
          muted(`${usage.padEnd(width)}${what}`),
        ),
      };
    }
    case 'ls':
      if (bare(arg) === 'blog') {
        return { lines: posts.map(post => postLine(post, post.slug)) };
      }
      return {
        lines: [
          muted(
            Object.keys(pages)
              .map(p => `${p}/`)
              .join('  '),
          ),
        ],
      };
    case 'cd': {
      // `~/projects`, `/projects` and `projects/` all mean projects.
      const page = bare(arg);
      if (page === '' || page === '..') {
        return { lines: [], action: { type: 'navigate', href: '/' } };
      }
      const slug = page.startsWith('blog/') && page.slice('blog/'.length);
      const href = slug
        ? posts.some(post => post.slug === slug) && postPath(slug)
        : pages[page];
      return href
        ? { lines: [], action: { type: 'navigate', href } }
        : { lines: [error(`cd: ${arg}: no such file or directory`)] };
    }
    case 'open':
      return arg === 'cv'
        ? {
            lines: [muted('downloading Jaival_Saija_CV.pdf')],
            action: {
              type: 'download',
              href: userData.resumeUrl,
              filename: 'Jaival_Saija_CV.pdf',
            },
          }
        : { lines: [error(`open: ${arg || 'missing file'}: try open cv`)] };
    case 'contact':
      return {
        lines: [
          {
            text: `email      ${userData.email}`,
            href: `mailto:${userData.email}`,
          },
          {
            text: `linkedin   ${userData.socialLinks.linkedin.replace(/^https:\/\/(www\.)?/, '')}`,
            href: userData.socialLinks.linkedin,
          },
          {
            text: `github     ${userData.socialLinks.github.replace(/^https:\/\//, '')}`,
            href: userData.socialLinks.github,
          },
        ],
      };
    case 'whoami':
      return {
        lines: [{ text: userData.name }, muted(userData.headline.join(' '))],
      };
    case 'theme': {
      if ((families as readonly string[]).includes(arg)) {
        return { lines: [], action: { type: 'family', family: arg as Family } };
      }
      if ((modes as readonly string[]).includes(arg)) {
        return {
          lines: [],
          action: { type: 'mode', mode: arg as 'light' | 'dark' },
        };
      }
      return {
        lines: [
          error(
            `theme: ${arg || 'missing name'}: pick ${[...families, ...modes].join(', ')}`,
          ),
        ],
      };
    }
    case 'sudo':
      return arg === 'hire'
        ? {
            lines: [
              muted('[sudo] password for recruiter: ********'),
              { text: 'Access granted.', tone: 'ok' },
              muted(`opening mail to ${userData.email}`),
            ],
            action: { type: 'mail', subject: 'Working student role' },
          }
        : {
            lines: [
              error(
                `sudo: ${arg || 'missing command'}: not allowed. Try sudo hire`,
              ),
            ],
          };
    case 'tail':
      return bare(arg) === 'blog'
        ? { lines: posts.slice(0, 3).map(post => postLine(post, post.title)) }
        : { lines: [error(`tail: ${arg || 'missing file'}: try tail blog`)] };
    case 'clear':
      return { lines: [], action: { type: 'clear' } };
    case 'exit':
      return { lines: [], action: { type: 'close' } };
    default:
      return { lines: [error(`${name}: command not found. Try help`)] };
  }
}

/** The longest start all the strings share. */
function sharedStart(strings: string[]) {
  let start = strings[0] ?? '';
  for (const s of strings) {
    while (!s.startsWith(start)) {
      start = start.slice(0, -1);
    }
  }
  return start;
}

/**
 * Tab: the input with its last word completed. A command name completes when
 * exactly one fits; an argument completes as far as every fit agrees, like a
 * shell. Otherwise the input as it is.
 */
export function complete(
  input: string,
  posts: readonly BlogEntry[] = [],
): string {
  const words = input.trimStart().split(/\s+/);
  if (words.length === 1) {
    const fits = commandNames.filter(c => c.startsWith(words[0].toLowerCase()));
    return fits.length === 1 ? `${fits[0]} ` : input;
  }
  if (words.length !== 2) {
    return input;
  }
  const command = words[0].toLowerCase();
  // Only the leading ~/ goes: a trailing slash asks for what is inside.
  const typed = words[1].toLowerCase().replace(/^~?\/?/, '');
  const options =
    command === 'cd' && typed.startsWith('blog/')
      ? posts.map(post => `blog/${post.slug}`)
      : (completions[command] ?? []);
  const fits = options.filter(option => option.startsWith(typed));
  const done = sharedStart(fits);
  return done.length > typed.length ? `${words[0]} ${done}` : input;
}
