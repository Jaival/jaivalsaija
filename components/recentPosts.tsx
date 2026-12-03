import Link from 'next/link';
import { SectionLabel } from '@/components/pipeline';
import { getBlog } from '@/utils/blog';
import { formatPostDate, kindLabel, postKind } from '@/utils/blog/kind';
import { blogPath, postPath } from '@/utils/blog/paths';

const SHOWN = 4;

/**
 * Home "git log": the newest feed entries as log lines, the date first, then
 * its kind and the title. A series counts once, as its newest part,
 * so one busy series can't fill the list.
 */
export default async function RecentPosts() {
  const { feed } = await getBlog();
  // A part with its own card can also be its series' newest part; show it once.
  const posts = [
    ...new Map(
      feed
        .map(item => (item.kind === 'post' ? item.post : item.latest))
        .map(post => [post.slug, post]),
    ).values(),
  ].slice(0, SHOWN);
  if (posts.length === 0) {
    return null;
  }

  return (
    <section className='mt-12'>
      <SectionLabel>git log</SectionLabel>
      <ul>
        {posts.map(post => {
          const kind = kindLabel(postKind(post)).toLowerCase();
          return (
            <li key={post.slug} className='border-t border-border'>
              {/* Phones: date · kind on one line, the title under it. From
                sm: three columns, date, kind, title. */}
              <Link
                href={postPath(post.slug)}
                className='group grid gap-x-4 py-3 sm:grid-cols-[7rem_5rem_minmax(0,1fr)] sm:items-baseline'
              >
                <p className='font-mono text-sm text-muted-foreground'>
                  <time dateTime={post.date}>{formatPostDate(post.date)}</time>
                  <span className='sm:hidden'> · {kind}</span>
                </p>
                <p className='hidden font-mono text-sm text-muted-foreground sm:block'>
                  {kind}
                </p>
                <h3 className='text-foreground transition-colors duration-200 ease-out group-hover:text-primary'>
                  {post.title}
                </h3>
              </Link>
            </li>
          );
        })}
      </ul>
      <div>
        <Link
          href={blogPath}
          className='mt-3 inline-block font-mono text-sm text-muted-foreground underline decoration-border underline-offset-4 transition-colors duration-200 ease-out hover:text-primary hover:decoration-primary'
        >
          all posts <span aria-hidden>→</span>
        </Link>
      </div>
    </section>
  );
}
