import { ImageResponse } from 'next/og';
import series from '@/content/series';
import userData from '@/utils/data';
import { getBlog } from '@/utils/blog';
import { formatPostDate, kindLabel, postKind } from '@/utils/blog/kind';
import { ogColor, ogFonts, ogHost } from '@/utils/og';

export const alt = 'Blog post by Jaival Saija';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

// One card per post, rendered at build time alongside the page. An unknown
// slug is a 404, as on the page, not a render attempt.
export const dynamicParams = false;

export async function generateStaticParams() {
  const { posts } = await getBlog();
  return posts.map(({ slug }) => ({ slug }));
}

// Same flat theme and fonts as app/opengraph-image.tsx, with the post title
// as the headline so a shared link says what it's about.
export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = (await getBlog()).post(slug);
  const title = post?.title ?? userData.name;

  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: 80,
        backgroundColor: ogColor.background,
        color: ogColor.foreground,
        fontFamily: 'Atkinson',
      }}
    >
      <div
        style={{
          display: 'flex',
          fontFamily: 'Obel Mono',
          fontSize: 28,
          color: ogColor.primary,
        }}
      >
        {post
          ? `${post.series ? series[post.series].title : kindLabel(postKind(post))} · ${formatPostDate(post.date)}`
          : 'Blog'}
      </div>

      <div
        style={{
          display: 'flex',
          fontSize: title.length > 60 ? 64 : 80,
          fontWeight: 700,
          lineHeight: 1.1,
          letterSpacing: -1.5,
        }}
      >
        {title}
      </div>

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'baseline',
          paddingTop: 28,
          borderTop: `2px solid ${ogColor.border}`,
        }}
      >
        <div style={{ display: 'flex', fontSize: 32 }}>{userData.name}</div>
        <div
          style={{
            display: 'flex',
            fontFamily: 'Obel Mono',
            fontSize: 28,
            color: ogColor.muted,
          }}
        >
          {ogHost}
        </div>
      </div>
    </div>,
    { ...size, fonts: await ogFonts() },
  );
}
