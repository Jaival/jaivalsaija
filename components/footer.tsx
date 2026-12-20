import Link from 'next/link';
import userData from 'utils/data';
import CommandHint from '@/components/commandHint';
import FamilyPicker from '@/components/familyPicker';
import { formatPostDate } from '@/utils/blog/kind';

// Contact routes on every page, so the CV is never more than one click away.
// LinkedIn and GitHub first: they're what recruiters check.
const footerLinks = [
  { label: 'email', href: `mailto:${userData.email}` },
  { label: 'linkedin', href: userData.socialLinks.linkedin, external: true },
  { label: 'github', href: userData.socialLinks.github, external: true },
  // The page, not the file: it has the download button, and reads on a phone.
  { label: 'cv', href: '/cv' },
];

const dot = <span aria-hidden>·</span>;

// The commit this deploy was built from. Vercel sets these; a local build
// has no row.
const { VERCEL_GIT_COMMIT_SHA: sha, VERCEL_GIT_REPO_OWNER: owner } =
  process.env;
const repo = process.env.VERCEL_GIT_REPO_SLUG;
// A preview deploy says which branch it is, like a shell prompt: main@1a2b3c4.
const branch = process.env.VERCEL_GIT_COMMIT_REF;
const buildDay = process.env.BUILD_DAY;

/**
 * Mono lines, `·` separated, under a rule: contact, then the colour family
 * with the commit and day of the build at the right (under it on phones).
 */
export default function Footer() {
  return (
    <footer className='border-t border-border'>
      <div className='max-w-4xl px-4 md:px-8 py-8 mx-auto space-y-2'>
        <nav aria-label='Contact'>
          <ul className='flex flex-wrap items-center gap-x-3 gap-y-2 font-mono text-sm text-muted-foreground'>
            <li>© {new Date().getFullYear()} Jaival Saija</li>
            {footerLinks.map(({ label, href, external }) => (
              <li key={label} className='flex items-center gap-x-3'>
                {dot}
                <a
                  href={href}
                  {...(external && {
                    target: '_blank',
                    rel: 'noopener noreferrer',
                  })}
                  className='inline-block min-w-6 py-0.5 text-center underline decoration-transparent underline-offset-4 transition-[color,text-decoration-color] duration-200 ease-out hover:text-primary hover:decoration-primary'
                >
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className='flex flex-wrap items-center justify-between gap-x-6 gap-y-2'>
          <div className='flex flex-wrap items-center gap-x-6 gap-y-2'>
            <FamilyPicker />
            <CommandHint />
          </div>
          {sha && owner && repo && buildDay && (
            <p className='flex flex-wrap items-center gap-x-3 font-mono text-sm text-muted-foreground'>
              <span aria-hidden>~/.build</span>
              <span className='sr-only'>{'Built from commit '}</span>
              <a
                href={`https://github.com/${owner}/${repo}/commit/${sha}`}
                target='_blank'
                rel='noopener noreferrer'
                className='py-0.5 underline decoration-transparent underline-offset-4 transition-[color,text-decoration-color] duration-200 ease-out hover:text-primary hover:decoration-primary'
              >
                {branch && `${branch}@`}
                {sha.slice(0, 7)}
              </a>
              {dot}
              <span className='sr-only'>{' on '}</span>
              {formatPostDate(buildDay)}
              {dot}
              <Link
                href='/site'
                className='py-0.5 underline decoration-transparent underline-offset-4 transition-[color,text-decoration-color] duration-200 ease-out hover:text-primary hover:decoration-primary'
              >
                how it ships
              </Link>
            </p>
          )}
        </div>
      </div>
    </footer>
  );
}
