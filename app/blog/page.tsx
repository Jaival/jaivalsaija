import { Metadata } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { SectionLabel } from '@/components/pipeline';
import PostRows, { pad } from '@/components/postRows';
import series from '@/content/series';
import { getBlog, type Post } from '@/utils/blog';
import { formatPostDate, kindLabel, postKind } from '@/utils/blog/kind';
import { blogPath, feedPath, postPath, seriesPath } from '@/utils/blog/paths';

export const metadata: Metadata = {
  alternates: { canonical: blogPath },
  title: 'Blog - Jaival Saija',
  description:
    "What I'm building and learning: longer posts on DevOps and cloud work, and short updates in between.",
};

const kicker =
  'font-mono text-sm uppercase tracking-[0.12em] text-muted-foreground';

const plural = (count: number, word: string) =>
  `${count} ${word}${count === 1 ? '' : 's'}`;

/**
 * What a series holds, e.g. "setup guide + 4 releases · v0.3.0 → v1.0.0".
 * Parts are oldest first.
 */
function seriesContents(parts: Post[], hasGuide: boolean) {
  const releases = parts.flatMap(part =>
    postKind(part) === 'release' && part.release ? [part.release] : [],
  );
  const allReleases = releases.length === parts.length;
  const count = plural(parts.length, allReleases ? 'release' : 'post');
  const range =
    releases.length > 1
      ? ` · v${releases[0]} → v${releases.at(-1)}`
      : releases.length === 1
        ? ` · v${releases[0]}`
        : '';
  return `${hasGuide ? 'setup guide + ' : ''}${count}${range}`;
}

// /blog, Editorial: a big headline, the newest long post as the lead story,
// the series as lettered rows, then the archive by year, numbered from the
// oldest post (01).
export default async function BlogPage() {
  const blog = await getBlog();
  const { posts } = blog;
  // Series in the order of their newest part, newest first.
  const seriesIds = [...new Set(posts.flatMap(post => post.series ?? []))];
  const lead = posts.find(post => post.type === 'post') ?? posts[0];
  const rest = posts.filter(post => post !== lead);
  const years = [...new Set(rest.map(post => post.date.slice(0, 4)))];
  const number = (post: Post) => posts.length - posts.indexOf(post);

  const facts: [string, ReactNode][] = [
    ['Latest', formatPostDate(posts[0].date)],
    ['Posts', posts.length],
    ['Series', seriesIds.length],
    [
      'Follow',
      // A plain link, not a Next <Link>: the feed is XML, not a page.
      <a
        key='rss'
        href={feedPath}
        className='underline decoration-border underline-offset-4 transition-colors duration-200 ease-out hover:text-primary hover:decoration-primary'
      >
        rss
      </a>,
    ],
  ];

  return (
    <section className='min-h-svh pt-10 md:pt-16 pb-20'>
      <div className='max-w-4xl mx-auto px-4 md:px-8'>
        <p className={kicker}>
          ~/blog · {plural(posts.length, 'post')} · {seriesIds.length} series
        </p>
        <h1 className='mt-6 text-5xl md:text-7xl font-semibold leading-[0.95] tracking-[-0.035em] text-foreground text-balance'>
          What I&apos;m building.
          <br />
          <span className='text-primary'>And what broke.</span>
        </h1>

        <div className='mt-8 grid gap-8 md:grid-cols-[1.4fr_1fr]'>
          <p className='text-lg leading-relaxed text-foreground text-pretty'>
            Longer write-ups on DevOps and cloud work, and short updates in
            between. Real numbers, real stack names, and the parts that went
            wrong.
          </p>
          <dl className='border-l border-border pl-4 font-mono text-sm leading-7 text-muted-foreground'>
            {facts.map(([term, value]) => (
              <div key={term}>
                <dt className='inline text-foreground'>{term}</dt>{' '}
                <dd className='inline'>{value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <section className='mt-14'>
          <SectionLabel command='cat latest.md'>latest</SectionLabel>
          <Link
            href={postPath(lead.slug)}
            className='group block border-t border-border pt-6'
          >
            <p className={kicker}>
              <span className='text-primary'>{pad(number(lead))}</span> ·{' '}
              {kindLabel(postKind(lead))} · {formatPostDate(lead.date)} ·{' '}
              {lead.readingMinutes} min
            </p>
            <h3 className='mt-3 text-3xl md:text-5xl font-semibold leading-[1.05] tracking-tight text-foreground text-balance transition-colors duration-200 ease-out group-hover:text-primary'>
              {lead.title}
            </h3>
            <p className='mt-4 max-w-2xl text-lg leading-relaxed text-muted-foreground text-pretty'>
              {lead.summary}
            </p>
          </Link>
        </section>

        {seriesIds.length > 0 && (
          <section className='mt-14'>
            <SectionLabel command='ls series/' count={seriesIds.length}>
              series
            </SectionLabel>
            <ol>
              {seriesIds.map((id, i) => (
                <li key={id} className='border-t border-border'>
                  <Link
                    href={seriesPath(id)}
                    className='group grid grid-cols-[2.5rem_minmax(0,1fr)] gap-x-4 py-4'
                  >
                    <span className='pt-1 font-mono text-sm text-primary'>
                      {String.fromCharCode(65 + i)}
                    </span>
                    <div>
                      <h3 className='text-lg md:text-xl font-semibold leading-snug text-foreground transition-colors duration-200 ease-out group-hover:text-primary'>
                        {series[id].title}
                      </h3>
                      <p className='mt-1 font-mono text-sm text-muted-foreground'>
                        {seriesContents(
                          blog.series(id),
                          Boolean(series[id].guide),
                        )}
                      </p>
                    </div>
                  </Link>
                </li>
              ))}
            </ol>
          </section>
        )}

        {rest.length > 0 && (
          <section className='mt-14'>
            <SectionLabel command='ls posts/' count={posts.length}>
              all posts
            </SectionLabel>
            {years.map(year => (
              <div key={year} className='mt-6 first-of-type:mt-0'>
                <p className='mb-2 font-mono text-sm text-muted-foreground'>
                  {year}
                </p>
                <PostRows
                  posts={rest.filter(post => post.date.startsWith(year))}
                  number={number}
                  year={false}
                />
              </div>
            ))}
          </section>
        )}
      </div>
    </section>
  );
}
