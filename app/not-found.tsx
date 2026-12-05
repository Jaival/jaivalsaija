import { Metadata } from 'next';
import Link from 'next/link';
import { SectionLabel } from '@/components/pipeline';
import MissingPath, { DidYouMean } from '@/components/missingPath';
import { getBlog } from '@/utils/blog';
import { blogPath, postPath, seriesPath } from '@/utils/blog/paths';
import { buttonPrimary, mutedLink } from '@/utils/buttons';
import { navigationItems, pagePaths } from '@/utils/site';

export const metadata: Metadata = {
  title: 'Not found - Jaival Saija',
};

// A shell's error for a path that isn't there, under the title, its
// "did you mean" for the nearest real page, and `ls` of every page.
export default async function NotFound() {
  const { posts } = await getBlog();
  const series = new Set(posts.flatMap(post => post.series ?? []));
  const paths = [
    ...pagePaths,
    blogPath,
    ...posts.map(post => postPath(post.slug)),
    ...[...series].map(seriesPath),
  ];
  return (
    <section className='min-h-[70svh] pt-10 md:pt-16 pb-20'>
      <div className='max-w-4xl mx-auto px-4 md:px-8'>
        <SectionLabel as='h1'>Not found</SectionLabel>
        <p className='font-mono text-sm text-muted-foreground break-words'>
          cd: <MissingPath />: no such file or directory
        </p>
        <DidYouMean paths={paths} />
        {/* What does exist: every page, as `ls` would print it. */}
        <p className='mt-2 font-mono text-sm text-muted-foreground break-words'>
          <span aria-hidden>
            <span className='text-primary'>$</span> ls ~
          </span>
          <span className='sr-only'>Pages:</span>
          <br />
          {[...navigationItems, { href: '/site', label: 'site' }].map(
            ({ href, label }) => (
              <Link key={href} href={href} className={`${mutedLink} mr-4`}>
                {label}/
              </Link>
            ),
          )}
        </p>
        <p className='mt-4 text-foreground leading-relaxed'>
          This page doesn&apos;t exist, or it moved.
        </p>
        <Link href='/' className={`mt-6 ${buttonPrimary}`}>
          Back to home
        </Link>
      </div>
    </section>
  );
}
