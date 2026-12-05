import { mutedLink } from '@/utils/buttons';
import Chevron from '@/components/chevron';
import Link from 'next/link';
import { SectionLabel } from '@/components/pipeline';
import StatusText from '@/components/statusText';
import { getProjects } from '@/utils/projects';

const SHOWN = 3;

/**
 * Home "pipelines": the first projects of /projects as ruled rows, each with
 * its live status (see utils/projects.ts). Reorder the projects in
 * utils/data.ts and home follows.
 */
export default async function PipelineCards() {
  const projects = (await getProjects()).slice(0, SHOWN);
  return (
    <section id='pipelines' className='mt-14 scroll-mt-28'>
      <SectionLabel command='gh run list --limit 3'>pipelines</SectionLabel>
      <ul>
        {projects.map(({ project, status }) => (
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
              {status && <StatusText status={status} className='shrink-0' />}
            </a>
          </li>
        ))}
      </ul>
      <div className='border-t border-border pt-3'>
        <Link href='/projects' className={mutedLink}>
          all projects <Chevron dir='right' />
        </Link>
      </div>
    </section>
  );
}
