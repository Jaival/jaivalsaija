// Theme lab: dev-only mock-ups of the v5 redesign in every candidate palette.
// Not a real page. 404 outside `next dev`, noindex, not in sitemap.ts.
// Delete app/theme-lab/ before merging the redesign.
import type { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import type { CSSProperties, ReactNode } from 'react';
import { cv } from '@/utils/cv';
import { getBlog } from '@/utils/blog';
import { formatPostDate, kindLabel, postKind } from '@/utils/blog/kind';
import userData from '@/utils/data';
import { fontSets } from './fonts';
import { checks, contrast, families, palettes, type Palette } from './palettes';

export const metadata: Metadata = {
  title: 'Theme lab',
  robots: { index: false, follow: false },
};

const sans = 'font-(family-name:--lab-text)';
const mono = 'font-(family-name:--lab-mono)';
const head = 'font-(family-name:--lab-head)';
const focus =
  'outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(color:--accent)';
/** `?focus=1` paints the focus ring on one control per block for screenshots. */
const forced =
  'outline-solid! outline-2 outline-offset-2 outline-(color:--accent)';
const link = `${mono} text-sm text-(--muted) underline decoration-(--rule) underline-offset-4 hover:text-(--accent) hover:decoration-(--accent) ${focus}`;

const vars = (p: Palette) =>
  ({
    '--bg': p.bg,
    '--fg': p.fg,
    '--fg2': p.fg2,
    '--muted': p.muted,
    '--rule': p.rule,
    '--accent': p.accent,
    '--on-accent': p.onAccent,
    '--success': p.success,
    '--surface': p.surface,
    colorScheme: p.mode,
  }) as CSSProperties;

function Label({ children }: { children: ReactNode }) {
  return (
    <h2
      className={`${mono} mb-3 text-sm font-medium tracking-wide text-(--muted) lowercase`}
    >
      {children}
    </h2>
  );
}

function Nav({ showFocus }: { showFocus: boolean }) {
  const items = ['about', 'projects', 'experience', 'cv', 'blog', 'contact'];
  return (
    <header className='border-b border-(--rule) bg-(--bg)'>
      <div className='mx-auto flex max-w-4xl items-center justify-between gap-4 px-4 py-3 md:px-8'>
        <a
          href='#'
          className={`${mono} rounded-sm text-base font-semibold text-(--accent) ${focus}`}
        >
          jaival<span className='font-normal text-(--muted)'>@</span>saija
          <span className='font-normal text-(--muted)'>:~$</span>
        </a>
        <nav className='flex items-center gap-5'>
          <ul className={`${mono} hidden gap-5 text-sm md:flex`}>
            {items.map((item, i) => (
              <li key={item}>
                <a
                  href='#'
                  className={`py-2 ${i === 1 ? 'text-(--fg) underline decoration-(--accent) decoration-2 underline-offset-[6px]' : 'text-(--muted) hover:text-(--fg)'} ${focus}`}
                >
                  {item}
                </a>
              </li>
            ))}
          </ul>
          <button
            type='button'
            aria-label='Toggle dark mode'
            className={`grid size-10 place-items-center rounded-md border border-(--rule) text-(--muted) hover:text-(--fg) ${focus} ${showFocus ? forced : ''}`}
          >
            <span aria-hidden className={`${mono} text-sm`}>
              ◐
            </span>
          </button>
          <button
            type='button'
            aria-label='Menu'
            className={`grid size-10 place-items-center rounded-md border border-(--rule) text-(--muted) md:hidden ${focus}`}
          >
            <span aria-hidden>≡</span>
          </button>
        </nav>
      </div>
    </header>
  );
}

async function Home({ showFocus }: { showFocus: boolean }) {
  const blog = await getBlog();
  const [degree] = cv.education;
  const pipelines = userData.projects.slice(0, 3).map(project => {
    const release =
      project.releaseSeries &&
      blog.series(project.releaseSeries).findLast(part => part.release)
        ?.release;
    return {
      ...project,
      status: release
        ? { label: `v${release} released`, state: 'ok' as const }
        : project.status,
    };
  });
  const posts = [
    ...new Map(
      blog.feed
        .map(item => (item.kind === 'post' ? item.post : item.latest))
        .map(post => [post.slug, post]),
    ).values(),
  ].slice(0, 4);

  return (
    <>
      <section>
        <div className='flex items-center gap-4'>
          <Image
            src={userData.avatarUrl}
            alt={`Photo of ${userData.name}`}
            width={60}
            height={60}
            className='size-14 shrink-0 rounded-md object-cover md:size-[60px]'
          />
          <div className='min-w-0'>
            <p className='font-semibold text-(--fg)'>{userData.name}</p>
            <p className='text-sm text-(--fg2)'>
              {degree.title} student, {degree.org}
            </p>
          </div>
        </div>
        <h1
          className={`${head} lab-enter mt-8 max-w-2xl text-4xl font-semibold tracking-tight text-balance text-(--fg) md:text-5xl md:leading-[1.08]`}
        >
          {userData.headline}
        </h1>
        <div className='mt-8 flex flex-wrap items-center gap-x-6 gap-y-3'>
          <a
            href='#'
            className={`inline-flex h-11 items-center rounded-md bg-(--accent) px-5 text-sm font-semibold text-(--on-accent) hover:opacity-90 ${focus} ${showFocus ? forced : ''}`}
          >
            Download CV
          </a>
          <a href='#pipelines' className={link}>
            pipelines <span aria-hidden>↓</span>
          </a>
        </div>
      </section>

      <section className='mt-14'>
        <Label>status</Label>
        <dl>
          {userData.availability.facts.map(({ label, value }) => (
            <div
              key={label}
              className='grid gap-x-6 gap-y-0.5 border-t border-(--rule) py-3 sm:grid-cols-[8rem_minmax(0,1fr)]'
            >
              <dt className='text-sm text-(--muted)'>{label}</dt>
              <dd className='text-(--fg)'>{value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section id='pipelines' className='mt-14'>
        <Label>pipelines</Label>
        <ul>
          {pipelines.map((p, i) => (
            <li key={p.title} className='border-t border-(--rule)'>
              <a
                href='#'
                className={`group flex flex-col gap-x-6 gap-y-1 py-3 sm:flex-row sm:items-baseline sm:justify-between ${focus} ${showFocus && i === 0 ? forced : ''}`}
              >
                <span>
                  <span className='font-semibold text-(--fg) group-hover:text-(--accent)'>
                    {p.title}
                  </span>
                  <span className='text-(--fg2)'>
                    {' '}
                    · {p.stack.slice(0, 3).join(', ')}
                  </span>
                </span>
                {p.status && (
                  <span
                    className={`${mono} shrink-0 text-sm ${p.status.state === 'ok' ? 'text-(--success)' : 'text-(--muted)'}`}
                  >
                    <span aria-hidden>
                      {p.status.state === 'ok' ? '✓ ' : '○ '}
                    </span>
                    {p.status.label}
                  </span>
                )}
              </a>
            </li>
          ))}
        </ul>
        <a href='#' className={`${link} mt-3 inline-block`}>
          all projects <span aria-hidden>→</span>
        </a>
      </section>

      <section className='mt-14'>
        <Label>git log</Label>
        <ul>
          {posts.map(post => (
            <li key={post.slug} className='border-t border-(--rule)'>
              <a
                href='#'
                className={`group grid gap-x-4 py-3 sm:grid-cols-[7rem_5rem_minmax(0,1fr)] sm:items-baseline ${focus}`}
              >
                <span className={`${mono} text-sm text-(--muted)`}>
                  {formatPostDate(post.date)}
                  <span className='sm:hidden'>
                    {' · '}
                    {kindLabel(postKind(post)).toLowerCase()}
                  </span>
                </span>
                <span
                  className={`${mono} hidden text-sm text-(--muted) sm:inline`}
                >
                  {kindLabel(postKind(post)).toLowerCase()}
                </span>
                <span className='text-(--fg) group-hover:text-(--accent)'>
                  {post.title}
                </span>
              </a>
            </li>
          ))}
        </ul>
        <a href='#' className={`${link} mt-3 inline-block`}>
          all posts <span aria-hidden>→</span>
        </a>
      </section>
    </>
  );
}

function ProjectEntry() {
  const p = userData.projects[0];
  return (
    <section>
      <Label>/projects · one entry</Label>
      <h2
        className={`${head} mb-6 text-3xl font-semibold tracking-tight text-(--fg)`}
      >
        Projects
      </h2>
      <article className='border-t border-(--rule) pt-4'>
        <div className='flex flex-col gap-x-6 sm:flex-row sm:items-baseline sm:justify-between'>
          <h3 className='text-lg'>
            <span className='font-semibold text-(--fg)'>{p.title}</span>
            <span className='text-(--fg2)'> · {p.stack.join(', ')}</span>
          </h3>
          <p className={`${mono} shrink-0 text-sm text-(--muted)`}>{p.dates}</p>
        </div>
        <a href='#' className={`${link} mt-1 inline-block`}>
          github.com/Jaival/{p.title}
        </a>
        <p className='mt-3 leading-relaxed text-(--fg)'>{p.description}</p>
        {/* No "ships:" label: the delivery line is a second paragraph. */}
        <p className='mt-2 leading-relaxed text-(--fg2)'>{p.ships}</p>
      </article>
    </section>
  );
}

async function PostOpening() {
  const post = (await getBlog()).post('dockerizing-invoicely');
  if (!post) {
    return null;
  }
  const tok = {
    k: 'text-(--accent)',
    s: 'text-(--success)',
    c: 'text-(--muted)',
  };
  return (
    <section>
      <Label>/blog/… · post opening</Label>
      <div className='max-w-3xl'>
        <a href='#' className={`${link} mb-6 inline-block`}>
          <span aria-hidden>← </span>all posts
        </a>
        <p className={`${mono} text-sm text-(--muted)`}>
          {kindLabel(postKind(post)).toLowerCase()} ·{' '}
          {formatPostDate(post.date)} · {post.readingMinutes} min read
        </p>
        <h2
          className={`${head} mt-3 text-3xl font-semibold tracking-tight text-balance text-(--fg) md:text-4xl`}
        >
          {post.title}
        </h2>
        <p className='mt-4 text-lg leading-relaxed text-pretty text-(--fg2)'>
          {post.summary}
        </p>
        <p className='mt-8 leading-relaxed text-(--fg)'>
          By default a container runs as root. The Node images ship a{' '}
          <code
            className={`${mono} rounded-sm bg-(--surface) px-1 text-[0.9em]`}
          >
            node
          </code>{' '}
          user, so the runtime stage copies the files with{' '}
          <a
            href='#'
            className={`text-(--accent) underline underline-offset-4 ${focus}`}
          >
            --chown
          </a>{' '}
          and switches to it:
        </p>
        <pre
          className={`${mono} mt-5 overflow-x-auto rounded-md border border-(--rule) bg-(--surface) p-4 text-sm leading-relaxed`}
        >
          <code>
            <span className={tok.c}># runtime stage</span>
            {'\n'}
            <span className={tok.k}>COPY</span>
            <span className='text-(--fg)'>
              {' '}
              --from=build --chown=node:node{' '}
            </span>
            <span className={tok.s}>/app/.next/standalone</span>
            <span className='text-(--fg)'> ./</span>
            {'\n'}
            <span className={tok.k}>USER</span>
            <span className='text-(--fg)'> node</span>
            {'\n'}
            <span className={tok.k}>CMD</span>
            <span className='text-(--fg)'> [</span>
            <span className={tok.s}>&quot;node&quot;</span>
            <span className='text-(--fg)'>, </span>
            <span className={tok.s}>&quot;server.js&quot;</span>
            <span className='text-(--fg)'>]</span>
          </code>
        </pre>
      </div>
    </section>
  );
}

function ContrastTable({ p }: { p: Palette }) {
  return (
    <section>
      <Label>contrast · wcag aa</Label>
      <table className={`${mono} w-full text-sm`}>
        <tbody>
          {checks(p).map(([label, a, b, need]) => {
            const ratio = contrast(a, b);
            return (
              <tr key={label} className='border-t border-(--rule)'>
                <td className='py-1.5 text-(--fg2)'>{label}</td>
                <td className='py-1.5 text-right text-(--fg)'>
                  {ratio.toFixed(2)}
                </td>
                <td
                  className={`py-1.5 pl-3 text-right ${ratio >= need ? 'text-(--success)' : 'text-(--accent)'}`}
                >
                  {ratio >= need ? 'pass' : 'FAIL'}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </section>
  );
}

function Switcher({ current, fontId }: { current: Palette; fontId: string }) {
  return (
    <div className={`${mono} border-b border-(--rule) bg-(--surface) text-sm`}>
      <div className='mx-auto flex max-w-4xl flex-wrap items-center gap-x-4 gap-y-1 px-4 py-2 md:px-8'>
        <span className='text-(--muted)'>theme-lab</span>
        {families.map(f => (
          <span key={f.id} className='flex gap-2'>
            {f.pair.map(id => {
              const p = palettes.find(x => x.id === id)!;
              return (
                <a
                  key={id}
                  href={`?p=${id}&f=${fontId}`}
                  className={`${id === current.id ? 'text-(--accent) underline underline-offset-4' : 'text-(--fg2)'} ${focus}`}
                >
                  {id}
                  {p.isNew ? '*' : ''}
                </a>
              );
            })}
          </span>
        ))}
        <span className='text-(--muted)'>
          {current.id} {current.name} · {current.mode}
          {current.isNew ? ' · new' : ''}
        </span>
      </div>
    </div>
  );
}

export default async function ThemeLab({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  if (process.env.NODE_ENV !== 'development') {
    notFound();
  }
  const {
    p: id = 'A',
    f: fontId = 'atkinson',
    chrome,
    focus: showFocusParam,
  } = await searchParams;
  const p = palettes.find(x => x.id === id) ?? palettes[0];
  const showFocus = showFocusParam === '1';
  const font = fontSets.find(x => x.id === fontId) ?? fontSets[0];

  // Fixed over the real layout, so the mock's own nav and flat background
  // are all that's on screen.
  return (
    <div
      style={{
        ...vars(p),
        ...({
          '--lab-text': font.text,
          '--lab-head': font.head,
          '--lab-mono': font.mono,
        } as CSSProperties),
      }}
      className={`${sans} fixed inset-0 z-[100] overflow-auto bg-(--bg) text-(--fg) antialiased`}
    >
      <style>{`
        @keyframes lab-enter { from { opacity: 0; transform: translateY(6px); } }
        .lab-enter { animation: lab-enter 400ms cubic-bezier(0.23,1,0.32,1) both; }
        @media (prefers-reduced-motion: reduce) { .lab-enter { animation: none; } }
      `}</style>
      {chrome !== '0' && <Switcher current={p} fontId={font.id} />}
      <Nav showFocus={showFocus} />
      <main className='mx-auto max-w-4xl px-4 pt-10 pb-16 md:px-8 md:pt-16'>
        <Home showFocus={showFocus} />
        <div className='mt-20 space-y-20'>
          <ProjectEntry />
          <PostOpening />
          <ContrastTable p={p} />
        </div>
      </main>
      <footer className='border-t border-(--rule)'>
        <div
          className={`${mono} mx-auto flex max-w-4xl flex-wrap gap-x-5 gap-y-2 px-4 py-6 text-sm text-(--muted) md:px-8`}
        >
          <a href='#' className={link}>
            github
          </a>
          <a href='#' className={link}>
            linkedin
          </a>
          <a href='#' className={link}>
            rss
          </a>
          <span className='ml-auto'>© 2026 Jaival Saija</span>
        </div>
      </footer>
    </div>
  );
}
