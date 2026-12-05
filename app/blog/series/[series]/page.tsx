import { mutedLink } from '@/utils/buttons';
import Chevron from '@/components/chevron';
import { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { BareUrl, Rows, SectionLabel, type Row } from '@/components/pipeline';
import PostRows from '@/components/postRows';
import series, { type SeriesId } from '@/content/series';
import { getBlog } from '@/utils/blog';
import { blogPath, postPath, seriesPath } from '@/utils/blog/paths';

interface SeriesPageProps {
  params: Promise<{ series: string }>;
}

const isSeriesId = (id: string): id is SeriesId => Object.hasOwn(series, id);

// A page per series with at least one visible part; anything else is a 404.
export const dynamicParams = false;

export async function generateStaticParams() {
  const { posts } = await getBlog();
  const used = new Set(posts.map(post => post.series).filter(Boolean));
  return [...used].map(id => ({ series: id as string }));
}

export async function generateMetadata({
  params,
}: SeriesPageProps): Promise<Metadata> {
  const { series: id } = await params;
  if (!isSeriesId(id)) {
    return {};
  }
  const { title, description } = series[id];
  return {
    title: `${title} - Jaival Saija`,
    description,
    alternates: { canonical: seriesPath(id) },
  };
}

export default async function SeriesPage({ params }: SeriesPageProps) {
  const { series: id } = await params;
  if (!isSeriesId(id)) {
    notFound();
  }

  const { title, description, url, guide: guideSlug } = series[id];
  const blog = await getBlog();
  const parts = blog.series(id);
  const guide = guideSlug ? blog.post(guideSlug) : undefined;

  const rows: Row[] = [];
  if (url) {
    rows.push({
      label: 'repo',
      value: (
        <a
          href={url}
          target='_blank'
          rel='noopener noreferrer'
          className={mutedLink}
        >
          <BareUrl url={url} />
        </a>
      ),
    });
  }
  if (guide) {
    rows.push({
      label: 'start here',
      value: (
        <>
          <Link
            href={postPath(guide.slug)}
            className='font-medium underline decoration-border underline-offset-4 transition-colors duration-200 ease-out hover:text-primary hover:decoration-primary'
          >
            {guide.title}
          </Link>
          <span className='text-muted-foreground'>
            {' · '}the setup guide, kept current
          </span>
        </>
      ),
    });
  }

  // Editorial, like the post page: kicker, big title, description as deck.
  return (
    <section className='min-h-svh pt-10 md:pt-16 pb-20'>
      <div className='max-w-4xl mx-auto px-4 md:px-8'>
        <Link href={blogPath} className={`${mutedLink} mb-6 inline-block`}>
          <Chevron dir='left' /> all posts
        </Link>

        <div className='max-w-3xl'>
          <p className='font-mono text-sm uppercase tracking-[0.12em] text-muted-foreground'>
            Series · {parts.length} {parts.length === 1 ? 'part' : 'parts'}
          </p>
          <h1 className='mt-5 text-4xl md:text-6xl font-semibold leading-[1.0] tracking-[-0.03em] text-foreground text-balance'>
            {title}
          </h1>
          <p className='mt-6 text-xl md:text-2xl leading-snug text-muted-foreground text-pretty'>
            {description}
          </p>
        </div>
        {rows.length > 0 && (
          <Rows labelWidth='8rem' rows={rows} className='mt-8' />
        )}

        <section className='mt-14'>
          <SectionLabel command={`ls ${id}/`} count={parts.length}>
            parts
          </SectionLabel>
          {/* Newest part first, like the blog; the number is the part. */}
          <PostRows
            posts={parts.toReversed()}
            number={post => post.seriesPart ?? 0}
          />
        </section>
      </div>
    </section>
  );
}
