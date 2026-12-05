import { Metadata } from 'next';
import Link from 'next/link';
import Chevron from '@/components/chevron';
import { Rows, SectionLabel } from '@/components/pipeline';
import { postPath } from '@/utils/blog/paths';
import { mutedLink } from '@/utils/buttons';
import { formatPostDate } from '@/utils/blog/kind';
import { getCi } from '@/utils/github';
import { families } from '@/utils/theme';
import { z } from 'zod';
import lighthouse from '../../lighthouserc.json';

export const metadata: Metadata = {
  alternates: { canonical: '/site' },
  title: 'This site - Jaival Saija',
  description:
    'How this site gets checked, built and deployed: GitHub Actions, CodeQL, Lighthouse, Vercel previews and the tests behind them.',
};

const repoUrl = 'https://github.com/Jaival/jaivalsaija';

// Read from the config CI runs, so the targets here can't drift from it.
const assertions = z
  .record(z.string(), z.tuple([z.string(), z.object({ minScore: z.number() })]))
  .parse(lighthouse.ci.assert.assertions);
const score = (category: string) =>
  Math.round(assertions[`categories:${category}`][1].minScore * 100);
const scored = lighthouse.ci.collect.url
  .map(url => new URL(url).pathname)
  .join(', ');

const code = (text: string) => (
  <code className='font-mono text-[0.9em]'>{text}</code>
);

// /site: the site's own pipeline, as proof of the work the rest of it
// describes. Every claim is what the repo's workflows and config do; the
// numbers come from that config or from GitHub, not from this file.
export default async function SitePage() {
  const ci = await getCi(repoUrl);

  return (
    <section className='min-h-svh pt-10 md:pt-16 pb-20'>
      <div className='max-w-4xl mx-auto px-4 md:px-8'>
        <SectionLabel as='h1'>This site</SectionLabel>
        <p className='text-lg md:text-xl text-foreground leading-relaxed'>
          This site is a Next.js app in a public repo. Every change goes through
          the same pipeline I would set up at work, so here is what it does.
        </p>

        {ci && (
          <section className='mt-12'>
            <SectionLabel command='gh run list --branch main'>
              status
            </SectionLabel>
            <Rows
              labelWidth='8rem'
              rows={[
                {
                  label: 'main',
                  value: (
                    <a
                      href={ci.url}
                      target='_blank'
                      rel='noopener noreferrer'
                      className={mutedLink}
                    >
                      <span
                        aria-hidden
                        className={
                          ci.passing ? 'text-success' : 'text-destructive'
                        }
                      >
                        {ci.passing ? '✓' : '✗'}{' '}
                      </span>
                      ci {ci.passing ? 'passing' : 'failing'} on {ci.sha},{' '}
                      {formatPostDate(ci.day)}
                    </a>
                  ),
                },
              ]}
            />
          </section>
        )}

        <section className='mt-12'>
          <SectionLabel command='ls .github/workflows'>
            on every pull request
          </SectionLabel>
          <Rows
            labelWidth='8rem'
            rows={[
              {
                label: 'CI',
                value: (
                  <>
                    GitHub Actions installs from the lockfile (
                    {code('--frozen-lockfile')}) on a pinned Bun version, then
                    runs the type-check, ESLint with zero warnings allowed, the
                    tests, a Prettier check and a full {code('next build')}. A
                    red run blocks the merge, and it runs again on every push to
                    main.
                  </>
                ),
              },
              {
                label: 'CodeQL',
                value:
                  'Scans the TypeScript for security bugs on every pull request, every push to main and every Monday. When it flagged the inline theme script, a false positive, I escaped the JSON in it anyway.',
              },
              {
                label: 'Lighthouse',
                value: `Builds the site and scores ${scored}. Targets: performance ${score('performance')}, accessibility ${score('accessibility')}, best practices ${score('best-practices')}, SEO ${score('seo')}. They warn and don't block: a dip shows in the report.`,
              },
              {
                label: 'Preview',
                value:
                  'Vercel deploys every pull request to its own URL, so I click through a change before it reaches main.',
              },
            ]}
          />
        </section>

        <section className='mt-12'>
          <SectionLabel command='bun test'>what the tests check</SectionLabel>
          <Rows
            labelWidth='8rem'
            rows={[
              {
                label: 'Contrast',
                value: (
                  <>
                    Every text colour pair in all {families.length} colour
                    themes, light and dark, against WCAG AA (4.5:1). The test
                    reads the colours from {code('globals.css')}, so a new
                    colour can&apos;t skip it.
                  </>
                ),
              },
              {
                label: 'Blog',
                value:
                  'Every post is checked when the site builds. Bad metadata, a gap in a version history or an untagged release fails the build instead of shipping a broken page.',
              },
              {
                label: 'CV',
                value:
                  'The CV page and the PDF read the same data. The tests pin its formats, like the date ranges and the status line the PDF prints.',
              },
              {
                label: 'CI status',
                value:
                  'The status above and on /projects comes from the GitHub Actions API. The tests cover how a commit with several workflows counts as passing or failing.',
              },
            ]}
          />
        </section>

        <section className='mt-12'>
          <SectionLabel command='git push origin main'>deploy</SectionLabel>
          <Rows
            labelWidth='8rem'
            rows={[
              {
                label: 'Production',
                value:
                  'A merge to main deploys to Vercel. Pages are static HTML built once. Home, /projects and this page rebuild hourly to pick up CI results.',
              },
              {
                label: 'One host',
                value:
                  'The bare domain and the old vercel.app address redirect to www.jaivalsaija.dev, so search engines index one host. Old paths like /experience redirect to where the content lives now.',
              },
              {
                label: 'Headers',
                value:
                  'HSTS for two years, no framing, no MIME sniffing, and a Content-Security-Policy in report-only mode while I watch for violations.',
              },
              {
                label: 'Dependencies',
                value:
                  'Dependabot opens one grouped pull request a week for minor and patch updates of packages and Actions. Majors come one by one, since they usually need code changes.',
              },
              {
                label: 'Branches',
                value:
                  'main only takes pull requests with signed commits, and only once CI and CodeQL pass. Nobody can force-push it. Bigger work lands as a stack of small pull requests: the last redesign was nine.',
              },
            ]}
          />
        </section>

        <div className='mt-10 flex flex-wrap gap-x-6 gap-y-3'>
          <a
            href={repoUrl}
            target='_blank'
            rel='noopener noreferrer'
            className={mutedLink}
          >
            the repo <Chevron dir='right' />
          </a>
          <Link href={postPath('building-this-blog')} className={mutedLink}>
            how the blog works <Chevron dir='right' />
          </Link>
        </div>
      </div>
    </section>
  );
}
