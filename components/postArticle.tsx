import Chevron from '@/components/chevron';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { CommitRail } from '@/components/backToTop';
import PostCover from '@/components/postCover';
import { PostByline, PostKicker } from '@/components/postMeta';
import { mutedLink } from '@/utils/buttons';
import type { Post } from '@/utils/blog';
import { blogPath } from '@/utils/blog/paths';

/** The back-to-top rail returns focus here, so the title is read first. */
const TITLE_ID = 'post-title';

/**
 * A post's page: back link, header, cover and body. Shared by the current
 * version and the older ones, so an old version reads exactly as it did.
 * `versions` goes under the summary, `children` after the body. Long posts
 * get the back-to-top rail.
 */
export default function PostArticle({
  post,
  versions,
  children,
}: {
  post: Post;
  versions?: ReactNode;
  children?: ReactNode;
}) {
  const { Content } = post;

  // Above the fold: the CSS entrance, so the title is readable before JS.
  // The page lines up with the nav (max-w-4xl); text keeps a reading width.
  return (
    <article className='min-h-svh pt-10 md:pt-16 pb-24'>
      <div className='max-w-4xl mx-auto px-4 md:px-8'>
        <div className='max-w-3xl'>
          <Link href={blogPath} className={`${mutedLink} mb-6 inline-block`}>
            <Chevron dir='left' /> all posts
          </Link>

          {/* Editorial header: kicker, big title, the summary as a deck,
              then the byline between rules. */}
          <header className='mb-10'>
            <PostKicker {...post} />
            <h1
              id={TITLE_ID}
              tabIndex={-1}
              className='mt-5 outline-none text-4xl md:text-6xl font-semibold leading-[1.0] tracking-[-0.03em] text-foreground text-balance'
            >
              {post.title}
            </h1>
            {post.type === 'post' && (
              <p className='mt-6 text-xl md:text-2xl leading-snug text-muted-foreground text-pretty'>
                {post.summary}
              </p>
            )}
            <div className='mt-8'>
              <PostByline {...post} />
            </div>
            {versions && <div className='mt-6'>{versions}</div>}
          </header>

          {post.cover && (
            <div className='mb-10'>
              <PostCover
                cover={post.cover}
                sizes='(max-width: 768px) 100vw, 768px'
                priority
              />
            </div>
          )}

          {/* Drop cap on the first paragraph, skipped when it starts with an
              inline element (data-no-dropcap) so a link or code word isn't split. */}
          <div className='[&>p:first-of-type:not([data-no-dropcap])]:first-letter:float-left [&>p:first-of-type:not([data-no-dropcap])]:first-letter:mr-2 [&>p:first-of-type:not([data-no-dropcap])]:first-letter:text-6xl [&>p:first-of-type:not([data-no-dropcap])]:first-letter:font-semibold [&>p:first-of-type:not([data-no-dropcap])]:first-letter:leading-[0.85] [&>p:first-of-type:not([data-no-dropcap])]:first-letter:text-primary'>
            <Content />
          </div>

          {children}
        </div>
      </div>

      <CommitRail targetId={TITLE_ID} readingMinutes={post.readingMinutes} />
    </article>
  );
}
