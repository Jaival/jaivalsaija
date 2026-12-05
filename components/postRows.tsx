import Link from 'next/link';
import type { Post } from '@/utils/blog';
import { formatPostDate, kindLabel, postKind } from '@/utils/blog/kind';
import { postPath } from '@/utils/blog/paths';

/** 3 -> '03'. Issue and part numbers in the number column. */
export const pad = (n: number) => String(n).padStart(2, '0');

/**
 * Posts as numbered ruled rows: the number in the left column, the title
 * with the kind and summary under it, the date at the right.
 */
export default function PostRows({
  posts,
  number,
  year = true,
}: {
  posts: Post[];
  /** What goes in the number column: an issue or a part number. */
  number: (post: Post) => number;
  /** Show the year in the date. Off in a list grouped by year. */
  year?: boolean;
}) {
  if (posts.length === 0) {
    return <p className='text-muted-foreground'>Nothing here yet.</p>;
  }

  return (
    <ol>
      {posts.map(post => (
        <li key={post.slug} className='border-t border-border'>
          <Link
            href={postPath(post.slug)}
            className='group grid grid-cols-[2.5rem_minmax(0,1fr)] gap-x-4 py-4 sm:grid-cols-[2.5rem_minmax(0,1fr)_auto]'
          >
            <span className='pt-1 font-mono text-sm text-primary'>
              {pad(number(post))}
            </span>
            <div>
              <h3 className='text-lg md:text-xl font-semibold leading-snug text-foreground transition-colors duration-200 ease-out group-hover:text-primary'>
                {post.title}
              </h3>
              <p className='mt-1 leading-relaxed text-muted-foreground text-pretty'>
                <span className='font-mono text-sm uppercase tracking-[0.1em]'>
                  {kindLabel(postKind(post))}
                  {post.draft && ' · draft'}
                </span>
                {' · '}
                {post.summary}
              </p>
            </div>
            <time
              dateTime={post.date}
              className='col-start-2 mt-1 font-mono text-sm whitespace-nowrap text-muted-foreground sm:col-start-3 sm:mt-0 sm:pt-1'
            >
              {formatPostDate(post.date, { year })}
            </time>
          </Link>
        </li>
      ))}
    </ol>
  );
}
