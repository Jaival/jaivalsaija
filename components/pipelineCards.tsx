import { mutedLink } from '@/utils/buttons';
import Chevron from '@/components/chevron';
import Link from 'next/link';
import { SectionLabel } from '@/components/pipeline';
import { getBlog } from '@/utils/blog';
import userData from '@/utils/data';
import { getCi } from '@/utils/github';

const SHOWN = 3;

const statusStyle = {
  ok: 'text-success',
  fail: 'text-destructive',
  wip: 'text-muted-foreground',
};
const statusMark = { ok: '✓', fail: '✗', wip: '○' };

/**
 * Home "pipelines": the first projects of /projects as ruled rows, each with
 * a status: the newest release from the blog for a project with a
 * releaseSeries, else its live CI result on main, else the one set by hand
 * in utils/data.ts.
 * Reorder the projects there and home follows.
 */
export default async function PipelineCards() {
  const blog = await getBlog();
  const projects = await Promise.all(
    userData.projects.slice(0, SHOWN).map(async project => {
      // Parts are oldest first, so the last one with a release is the newest.
      const release =
        project.releaseSeries &&
        blog.series(project.releaseSeries).findLast(part => part.release)
          ?.release;
      if (release) {
        return {
          ...project,
          status: { label: `v${release} released`, state: 'ok' as const },
        };
      }
      const ci = project.githubUrl && (await getCi(project.githubUrl));
      if (ci) {
        return {
          ...project,
          status: ci.passing
            ? { label: 'ci passing', state: 'ok' as const }
            : { label: 'ci failing', state: 'fail' as const },
        };
      }
      return project;
    }),
  );
  return (
    // scroll-mt: the hero's `pipelines ↓` jump lands below the sticky navbar.
    <section id='pipelines' className='mt-14 scroll-mt-28'>
      <SectionLabel command='gh run list --limit 3'>pipelines</SectionLabel>
      <ul>
        {projects.map(project => (
          <li key={project.title} className='border-t border-border'>
            <a
              href={project.githubUrl ?? '/projects'}
              target={project.githubUrl ? '_blank' : undefined}
              rel={project.githubUrl ? 'noopener noreferrer' : undefined}
              className='group flex flex-col gap-x-6 gap-y-1 py-3 sm:flex-row sm:items-baseline sm:justify-between focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background'
            >
              <h3>
                <span className='font-semibold text-foreground transition-colors duration-200 ease-out group-hover:text-primary'>
                  {project.title}
                </span>
                <span className='text-muted-foreground'>
                  {' '}
                  · {project.stack.slice(0, 3).join(', ')}
                </span>
              </h3>
              {project.status && (
                <p
                  className={`shrink-0 font-mono text-sm ${statusStyle[project.status.state]}`}
                >
                  <span aria-hidden>{statusMark[project.status.state]} </span>
                  {project.status.label}
                </p>
              )}
            </a>
          </li>
        ))}
      </ul>
      <Link href='/projects' className={`mt-3 inline-block ${mutedLink}`}>
        all projects <Chevron dir='right' />
      </Link>
    </section>
  );
}
