import Link from 'next/link';
import { KindTag, TitleLine } from '@/components/pipeline';
import type { Post } from '@/utils/blog';
import { formatPostDate, kindLabel, postKind } from '@/utils/blog/kind';
import { postPath } from '@/utils/blog/paths';

/** A muted mono link, like "all posts →" on home. */
export const mutedLink =
  'font-mono text-sm text-muted-foreground underline decoration-border underline-offset-4 transition-colors duration-200 ease-out hover:text-primary hover:decoration-primary';

function PostRow({ post, inSeries }: { post: Post; inSeries: boolean }) {
  const date = formatPostDate(post.date);

  return (
    <Link
      href={postPath(post.slug)}
      className='block py-4 [&_h3]:transition-colors [&_h3]:duration-200 [&_h3]:ease-out hover:[&_h3]:text-primary'
    >
      <TitleLine
        title={
          <>
            <KindTag>{kindLabel(postKind(post))}</KindTag>
            {post.draft && <KindTag>draft</KindTag>}
            {post.title}
          </>
        }
        // On a series page, the part number says where a post sits.
        dates={inSeries ? `part ${post.seriesPart} · ${date}` : date}
      />
      <p className='mt-1 text-muted-foreground leading-relaxed text-pretty'>
        {post.summary}
      </p>
    </Link>
  );
}

/**
 * Posts as rows: a kind tag before the title, the date at the right and the
 * summary under it.
 */
export default function PostRows({
  posts,
  inSeries = false,
}: {
  posts: Post[];
  inSeries?: boolean;
}) {
  if (posts.length === 0) {
    return <p className='text-muted-foreground'>Nothing here yet.</p>;
  }

  const row = 'border-b border-dashed border-border last:border-0';
  return (
    <ul>
      {posts.map(post => (
        <li key={post.slug} className={row}>
          <PostRow post={post} inSeries={inSeries} />
        </li>
      ))}
    </ul>
  );
}
