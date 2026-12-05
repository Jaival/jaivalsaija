import Link from 'next/link';
import { Fragment, type ReactNode } from 'react';
import series, { type SeriesId } from '@/content/series';
import { seriesPath } from '@/utils/blog/paths';
import { formatPostDate, kindLabel, postKind } from '@/utils/blog/kind';
import type { PostSummary } from '@/utils/blog/types';

function PostDate({ date }: { date: string }) {
  return <time dateTime={date}>{formatPostDate(date)}</time>;
}

/** `·` between facts, hidden from screen readers. */
function Dotted({ items }: { items: { key: string; node: ReactNode }[] }) {
  return items.map(({ key, node }, i) => (
    <Fragment key={key}>
      {i > 0 && (
        <span aria-hidden className='px-2'>
          ·
        </span>
      )}
      <span>{node}</span>
    </Fragment>
  ));
}

type KickerProps = Pick<
  PostSummary,
  'type' | 'release' | 'draft' | 'seriesPart'
> & {
  series?: SeriesId;
};

/**
 * The tracked uppercase line above a post's title: kind, draft and series
 * part, `·` separated.
 */
export function PostKicker({
  type,
  release,
  draft,
  series: seriesId,
  seriesPart,
}: KickerProps) {
  const items: { key: string; node: ReactNode }[] = [
    {
      key: 'kind',
      node: kindLabel(postKind({ type, release, series: seriesId })),
    },
  ];
  if (draft) {
    items.push({ key: 'draft', node: 'draft' });
  }
  if (seriesId) {
    items.push({
      key: 'series',
      node: (
        <>
          {seriesPart && `part ${seriesPart} of `}
          <Link
            href={seriesPath(seriesId)}
            className='underline decoration-border underline-offset-4 transition-colors duration-200 ease-out hover:text-primary hover:decoration-primary'
          >
            {series[seriesId].title}
          </Link>
        </>
      ),
    });
  }

  return (
    <p className='flex flex-wrap items-center gap-y-1 font-mono text-sm uppercase tracking-[0.12em] text-muted-foreground'>
      <Dotted items={items} />
    </p>
  );
}

type BylineProps = Pick<
  PostSummary,
  'date' | 'updated' | 'type' | 'readingMinutes'
>;

/**
 * The byline between two rules under a post's deck: author, date, update
 * date and reading time.
 */
export function PostByline({
  date,
  updated,
  type,
  readingMinutes,
}: BylineProps) {
  const items: { key: string; node: ReactNode }[] = [
    {
      key: 'author',
      node: <span className='text-foreground'>Jaival Saija</span>,
    },
    { key: 'date', node: <PostDate date={date} /> },
  ];
  if (updated) {
    items.push({
      key: 'updated',
      node: (
        <>
          updated <PostDate date={updated} />
        </>
      ),
    });
  }
  // Updates are a paragraph or two; a read time there is noise.
  if (type === 'post') {
    items.push({ key: 'read', node: `${readingMinutes} min read` });
  }

  return (
    <p className='flex flex-wrap items-center gap-y-1 border-y border-border py-3 font-mono text-sm text-muted-foreground'>
      <Dotted items={items} />
    </p>
  );
}
