import { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import React, { Suspense } from 'react';
import { ThemeProvider } from '../utils/provider';
import Navbar from '@/components/navbar';
import Footer from '@/components/footer';
import LoadingSpinner from '@/components/LoadingSpinner';
import ErrorBoundary from '@/components/ErrorBoundary';
import PageTransition from '@/components/pageTransition';
import { getBlog } from '@/utils/blog';
import { feedPath } from '@/utils/blog/paths';
import { siteUrl } from '@/utils/site';
import { defaultFamily, familyScript, themeColor } from '@/utils/theme';
import userData from '@/utils/data';
import './globals.css';

// Both are variable fonts, so one file each covers every weight.
// app/globals.css maps them to --font-sans and --font-mono. Both are local
// files so next/font can measure them and build a metric-matched fallback
// (no layout shift on swap); next/font/google has no metrics for Atkinson Next.

// Atkinson Hyperlegible Next (OFL 1.1, app/fonts/OFL-AtkinsonHyperlegibleNext.txt):
// the Latin variable file from @fontsource-variable/atkinson-hyperlegible-next.
const atkinson = localFont({
  src: './fonts/AtkinsonHyperlegibleNext-Latin-VF.woff2',
  weight: '200 800',
  display: 'swap',
  variable: '--font-atkinson',
});

// Obel Mono (OFL 1.1, app/fonts/OFL-ObelMono.txt), self-hosted: a Latin subset,
// weights 400-700, made by scripts/subset-obel-mono.py.
const obelMono = localFont({
  src: './fonts/ObelMono-Latin-VF.woff2',
  weight: '400 700',
  display: 'swap',
  variable: '--font-obel-mono',
});

// Written once: the browser tab, the Open Graph card and the Twitter card
// show the same title and description.
const title = `${userData.name} | ${userData.designation}`;
const description =
  'Jaival Saija is an M.Sc. Computer Science student in Kaiserslautern who ran AWS in production as a junior DevOps engineer. Looking for a working student or junior role in DevOps or cloud in Germany.';

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    'DevOps Engineer',
    'Cloud Engineer',
    'LLM Agents',
    'AWS',
    'Cloud Security',
    'CI/CD',
    'GitHub Actions',
    'Terraform',
    'Linux',
    'Docker',
    'Kubernetes',
    'Working Student',
    'Werkstudent',
    'Kaiserslautern',
    'Germany',
  ],
  authors: [{ name: 'Jaival Saija' }],
  creator: 'Jaival Saija',
  metadataBase: new URL(siteUrl),
  // Lets feed readers find the blog's RSS from any page on the site.
  alternates: {
    types: {
      'application/rss+xml': [{ url: feedPath, title: 'Jaival Saija - Blog' }],
    },
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: siteUrl,
    title,
    description,
    siteName: 'Jaival Saija',
  },
  twitter: {
    card: 'summary_large_image',
    title,
    description,
    creator: '@Jaival469',
  },
};

// Tints the mobile browser chrome (status bar / URL bar) to match the page.
// The theme toggle and the family script keep these in step with the
// visitor's choice (utils/theme.ts).
export const viewport: Viewport = {
  themeColor: [
    {
      media: '(prefers-color-scheme: light)',
      color: themeColor[defaultFamily].light,
    },
    {
      media: '(prefers-color-scheme: dark)',
      color: themeColor[defaultFamily].dark,
    },
  ],
  colorScheme: 'light dark',
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // The command bar's `ls blog` / `cd blog/<slug>`: a small list, not the MDX.
  const { posts } = await getBlog();
  const blogEntries = posts.map(({ slug, title, date }) => ({
    slug,
    title,
    date,
  }));

  return (
    <html
      lang='en'
      className={`${atkinson.variable} ${obelMono.variable}`}
      data-scroll-behavior='smooth'
      suppressHydrationWarning
    >
      <head>
        {/* Sets the stored colour family before first paint (utils/theme.ts). */}
        <script dangerouslySetInnerHTML={{ __html: familyScript }} />
      </head>
      <body className='min-h-svh text-foreground antialiased'>
        <ThemeProvider
          attribute='class'
          defaultTheme='system'
          enableSystem
          disableTransitionOnChange
        >
          <div className='flex min-h-svh flex-col grow'>
            {/* First tab stop on every page; shown only while focused. */}
            <a
              href='#main'
              className='sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:rounded-md focus:border focus:border-border focus:bg-background focus:px-4 focus:py-2 focus:font-mono focus:text-sm focus:text-primary'
            >
              skip to content
            </a>
            <Navbar posts={blogEntries} />
            <main id='main' className='flex-1'>
              <ErrorBoundary>
                {/* Route changes fade the new page in (components/pageTransition.tsx). */}
                <PageTransition>
                  <Suspense fallback={<LoadingSpinner />}>{children}</Suspense>
                </PageTransition>
              </ErrorBoundary>
            </main>
            <Footer />
          </div>
        </ThemeProvider>
      </body>
    </html>
  );
}
