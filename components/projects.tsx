import Chevron from '@/components/chevron';
import {
  kicker,
  PageHeader,
  textLink,
  type Fact,
} from '@/components/editorial';
import { BareUrl, SectionLabel } from '@/components/pipeline';
import { pad } from '@/components/postRows';
import StatusText from '@/components/statusText';
import { formatPostDate } from '@/utils/blog/kind';
import { mutedLink } from '@/utils/buttons';
import userData, { type Pipeline } from '@/utils/data';
import { getProjects, type LiveProject } from '@/utils/projects';
import Image from 'next/image';
import Link from 'next/link';

// /projects, Editorial: the page head, the featured project as the lead
// story, then every other project as a row with a margin (number, dates,
// kind, live status) and its pipeline as a strip of stages.

/** The stages left to right; the shipped one in the primary colour. */
function PipelineStrip({ pipeline }: { pipeline: Pipeline }) {
  const { stages, planned } = pipeline;
  return (
    <ol
      aria-label={planned ? 'Planned pipeline' : 'Pipeline'}
      className='mt-3 flex flex-wrap items-center gap-x-1.5 gap-y-2 font-mono text-sm'
    >
      {stages.map((stage, i) => {
        const shipped = !planned && i === stages.length - 1;
        const box = planned
          ? 'border-dashed border-border text-muted-foreground'
          : shipped
            ? 'border-primary text-primary'
            : 'border-border bg-muted text-foreground';
        return (
          <li key={stage.name} className='flex items-center gap-1.5'>
            {i > 0 && (
              <span className='whitespace-nowrap text-muted-foreground'>
                <span aria-hidden>→</span>
                {stage.on && (
                  <>
                    {' '}
                    <span className='sr-only'>on </span>
                    {stage.on} <span aria-hidden>→</span>
                  </>
                )}
              </span>
            )}
            <span className={`rounded border px-2 py-0.5 ${box}`}>
              {stage.name}
            </span>
          </li>
        );
      })}
      {planned && <li className='text-muted-foreground'>planned</li>}
    </ol>
  );
}

function ProjectLinks({ project }: { project: LiveProject['project'] }) {
  const { title, githubUrl, websiteUrl, websiteLabel = 'Live site' } = project;
  if (!githubUrl && !websiteUrl) {
    return null;
  }
  return (
    <p className='mt-3 flex flex-wrap items-baseline gap-x-4'>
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
  );
}

/** The live status, and the CI run it comes from when there is one. */
function LiveStatus({ status, ci }: Pick<LiveProject, 'status' | 'ci'>) {
  return (
    <>
      {status && <StatusText status={status} />}
      {ci && (
        <a
          href={ci.url}
          target='_blank'
          rel='noopener noreferrer'
          className={mutedLink}
          aria-label={`CI run on ${ci.sha}, ${formatPostDate(ci.day)}`}
        >
          {ci.sha} · {formatPostDate(ci.day, { year: false })}
        </a>
      )}
    </>
  );
}

function Lead({ live, number }: { live: LiveProject; number: number }) {
  const { project, status, ci } = live;
  return (
    <article className='grid gap-8 border-t border-border pt-6 md:grid-cols-[minmax(0,1fr)_15rem]'>
      <div>
        <p className={kicker}>
          <span className='text-primary'>{pad(number)}</span> · {project.kind} ·{' '}
          {project.dates}
        </p>
        <h3 className='mt-3 text-4xl md:text-5xl font-semibold leading-[1.05] tracking-tight text-foreground text-balance'>
          {project.title}
        </h3>
        <p className='mt-4 text-lg leading-relaxed text-muted-foreground text-pretty'>
          {project.description}
        </p>
        <PipelineStrip pipeline={project.pipeline} />
        <ProjectLinks project={project} />
      </div>
      <div className='self-start border-l border-border pl-4 font-mono text-sm leading-7 text-muted-foreground'>
        <p className='text-foreground'>Stack</p>
        <p>{project.stack.join(' · ')}</p>
        <p className='mt-2 text-foreground'>Status</p>
        <LiveStatus status={status} ci={ci} />
      </div>
    </article>
  );
}

function Row({ live, number }: { live: LiveProject; number: number }) {
  const { project, status, ci } = live;
  const { title, dates, kind, stack, description, imgUrl } = project;
  return (
    <article className='grid gap-x-8 gap-y-2 border-t border-border py-6 md:grid-cols-[10rem_minmax(0,1fr)]'>
      <div className='font-mono text-sm leading-relaxed text-muted-foreground'>
        <p>
          <span className='text-primary'>{pad(number)}</span> · {dates}
        </p>
        <p>{kind}</p>
        <div className='mt-1 md:mt-3'>
          <LiveStatus status={status} ci={ci} />
        </div>
      </div>
      <div className='min-w-0'>
        <div className='flex gap-4 md:gap-6'>
          <div className='min-w-0 flex-1'>
            <h3 className='text-2xl font-semibold leading-tight tracking-tight text-foreground'>
              {title}
            </h3>
            <p className='mt-1 font-mono text-sm text-muted-foreground'>
              {stack.join(' · ')}
            </p>
            <p className='mt-3 leading-relaxed text-foreground'>
              {description}
            </p>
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
        <PipelineStrip pipeline={project.pipeline} />
        <ProjectLinks project={project} />
      </div>
    </article>
  );
}

export default async function Projects() {
  const { githubUsername } = userData;
  const projects = await getProjects();
  const lead = projects.find(live => live.project.featured) ?? projects[0];
  const rest = projects.filter(live => live !== lead);
  const withCi = projects.filter(live => live.ci);
  const githubUrl = `https://github.com/${githubUsername}`;

  const facts: Fact[] = [
    ['Projects', projects.length],
    [
      'CI green',
      `${withCi.filter(live => live.ci?.passing).length} / ${withCi.length} on main`,
    ],
    [
      'In progress',
      projects.filter(live => live.status?.state === 'wip').length,
    ],
    [
      'More',
      <a
        key='github'
        href={githubUrl}
        target='_blank'
        rel='noopener noreferrer'
        className={textLink}
      >
        github.com/{githubUsername}
      </a>,
    ],
  ];

  return (
    <section className='min-h-svh pt-10 md:pt-16 pb-20'>
      <div className='max-w-4xl mx-auto px-4 md:px-8'>
        <PageHeader
          kicker={`~/projects · ${projects.length} projects · ci live from github`}
          title={['Things I build.', 'And how they ship.']}
          deck='What I build outside work, and how each one ships: what runs on a pull request, and what a merge or a tag releases. Every pipeline links to its code.'
          facts={facts}
        />

        <section className='mt-14'>
          <SectionLabel command='cat featured.md'>featured</SectionLabel>
          <Lead live={lead} number={1} />
        </section>

        <section className='mt-14'>
          <SectionLabel command='ls projects/' count={rest.length}>
            more projects
          </SectionLabel>
          {rest.map((live, i) => (
            <Row key={live.project.title} live={live} number={i + 2} />
          ))}
          <div className='border-t border-border pt-4'>
            <a
              href={githubUrl}
              target='_blank'
              rel='noopener noreferrer'
              className={mutedLink}
            >
              more on github.com/{githubUsername} <Chevron dir='right' />
            </a>
          </div>
        </section>
      </div>
    </section>
  );
}
