import { mutedLink } from '@/utils/buttons';
import Chevron from '@/components/chevron';
import Image from 'next/image';
import Link from 'next/link';
import {
  BareUrl,
  RuledRow,
  SectionLabel,
  TitleLine,
} from '@/components/pipeline';
import userData, { type Project } from '@/utils/data';
import { formatPostDate } from '@/utils/blog/kind';
import { getCi, type CiStatus } from '@/utils/github';

// /projects: the hand-picked projects as ruled rows. Each row has the stack
// and dates on the title line, the repo link, what it does and, in a second
// muted paragraph, how it ships, with the live CI result on main under it; a
// project with an image gets a small thumbnail at the right.

function ProjectRow({ project, ci }: { project: Project; ci?: CiStatus }) {
  const {
    title,
    dates,
    stack,
    description,
    imgUrl,
    githubUrl,
    websiteUrl,
    websiteLabel = 'Live site',
    ships,
  } = project;

  return (
    <RuledRow>
      <TitleLine as='h2' title={title} org={stack.join(', ')} dates={dates} />
      {(githubUrl || websiteUrl) && (
        <p className='mt-1 flex flex-wrap items-baseline gap-x-2'>
          {githubUrl && (
            <a
              href={githubUrl}
              target='_blank'
              rel='noopener noreferrer'
              className={mutedLink}
            >
              <BareUrl url={githubUrl} />
            </a>
          )}
          {githubUrl && websiteUrl && (
            <span aria-hidden className='text-muted-foreground'>
              ·
            </span>
          )}
          {websiteUrl && (
            <Link
              href={websiteUrl}
              // Internal paths (the setup guide) stay in the tab.
              {...(websiteUrl.startsWith('http') && {
                target: '_blank',
                rel: 'noopener noreferrer',
              })}
              className={`${mutedLink} lowercase`}
              aria-label={`${title}: ${websiteLabel}`}
            >
              {websiteLabel}
            </Link>
          )}
        </p>
      )}
      {/* The thumbnail sits beside the text, below the title line, so it
          never squeezes the stack or the date. */}
      <div className='mt-2 flex gap-4 md:gap-6'>
        <div className='min-w-0 flex-1'>
          <p className='text-foreground leading-relaxed'>{description}</p>
          {ships && (
            <p className='mt-2 leading-relaxed text-muted-foreground'>
              {ships}
            </p>
          )}
          {ci && (
            <a
              href={ci.url}
              target='_blank'
              rel='noopener noreferrer'
              className={`mt-2 inline-block ${mutedLink}`}
            >
              <span
                aria-hidden
                className={ci.passing ? 'text-success' : 'text-destructive'}
              >
                {ci.passing ? '✓' : '✗'}{' '}
              </span>
              ci {ci.passing ? 'passing' : 'failing'} on {ci.sha},{' '}
              {formatPostDate(ci.day)}
            </a>
          )}
        </div>
        {imgUrl && (
          <div className='relative mt-1.5 hidden h-20 w-32 shrink-0 overflow-hidden rounded-md border border-border bg-muted sm:block md:h-24 md:w-40'>
            <Image
              src={imgUrl}
              alt={`${title} screenshot`}
              fill
              className='object-cover object-top'
              sizes='160px'
            />
          </div>
        )}
      </div>
    </RuledRow>
  );
}

export default async function Projects() {
  const { projects, githubUsername } = userData;
  const cis = await Promise.all(
    projects.map(({ githubUrl }) => githubUrl && getCi(githubUrl)),
  );

  return (
    <section className='min-h-svh pt-10 md:pt-16 pb-20'>
      <div className='max-w-4xl mx-auto px-4 md:px-8'>
        <div>
          <SectionLabel as='h1' count={projects.length}>
            Projects
          </SectionLabel>
        </div>

        <div className='space-y-8'>
          {projects.map((project, i) => (
            <div key={project.title}>
              <ProjectRow project={project} ci={cis[i] || undefined} />
            </div>
          ))}
        </div>

        <div>
          <a
            href={`https://github.com/${githubUsername}`}
            target='_blank'
            rel='noopener noreferrer'
            className={`${mutedLink} mt-10 inline-block`}
          >
            more on github.com/{githubUsername} <Chevron dir='right' />
          </a>
        </div>
      </div>
    </section>
  );
}
