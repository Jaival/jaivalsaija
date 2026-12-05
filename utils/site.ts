import { blogPath } from '@/utils/blog/paths';

// The one host search engines should index. Every Vercel build uses it for
// canonical links, the sitemap, robots.txt and the RSS feed. Not
// VERCEL_PROJECT_PRODUCTION_URL: Vercel sets that to the project's shortest
// production domain, the apex, and the apex only redirects here. The same
// host is in the redirect in next.config.js; change both together.
const productionUrl = 'https://www.jaivalsaija.dev';

// NEXT_PUBLIC_SITE_URL overrides it, for a build that serves another host.
export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL
  ? `https://${process.env.NEXT_PUBLIC_SITE_URL.replace(/^https?:\/\//, '')}`
  : process.env.VERCEL
    ? productionUrl
    : 'http://localhost:3000';

/**
 * The navbar links, lowercase like paths in a shell. The label is also the
 * name the prompt and `cd` use: /aboutme is `~/about`.
 */
export const navigationItems = [
  { href: '/aboutme', label: 'about' },
  { href: '/projects', label: 'projects' },
  { href: '/cv', label: 'cv' },
  { href: blogPath, label: 'blog' },
  { href: '/contactme', label: 'contact' },
];

/**
 * The window event that opens the navbar command line, for buttons outside
 * the navbar (the footer hint). Here, not in commandBar.tsx: that file loads
 * on first open only.
 */
export const openCommandEvent = 'command-line:open';

/** The pages outside the blog, for the sitemap and the 404's suggestion. */
export const pagePaths = [
  '/',
  '/aboutme',
  '/projects',
  '/contactme',
  '/cv',
  '/site',
];

/** Absolute URL for a site path, e.g. '/blog' -> 'https://…/blog'. */
export const absoluteUrl = (pathname: string) =>
  new URL(pathname, siteUrl).toString();
