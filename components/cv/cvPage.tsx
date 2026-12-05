import { mutedLink } from '@/utils/buttons';
import Chevron from '@/components/chevron';
import Image from 'next/image';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { Rows, SectionLabel, TitleLine } from '@/components/pipeline';
import CvEntry from '@/components/cvEntry';
import { cv, statusLine } from '@/utils/cv';
import userData from '@/utils/data';
import CvDownload from './cvDownload';

// The CV as a page of the site, laid out like the "A · Pipeline" PDF. It is
// the reference build of the shared parts in components/pipeline.tsx. The
// words come from utils/cv.ts, the same data components/cv/cvPdfPipeline.tsx
// renders to the PDF this page offers. It is also the site's only page for
// skills, jobs and education: /experience redirects to #experience.

const link =
  'underline decoration-border underline-offset-4 transition-colors duration-200 ease-out hover:text-primary hover:decoration-primary';

const bullets =
  'mt-2 space-y-1.5 list-disc pl-5 marker:text-primary leading-relaxed';

function Section({ title, children }: { title: string; children: ReactNode }) {
  // The id is the anchor for /experience's redirect; scroll-mt keeps the
  // heading below the sticky navbar.
  return (
    <section id={title} className='mt-12 scroll-mt-28'>
      <SectionLabel command={`cat cv/${title}.md`}>{title}</SectionLabel>
      {children}
    </section>
  );
}

export default function CvPage() {
  const [site, ...profiles] = cv.links;

  return (
    <section className='min-h-svh pt-10 md:pt-16 pb-20'>
      <div className='max-w-4xl mx-auto px-4 md:px-8'>
        {/* Above the fold: CSS entrance, visible before hydration. */}
        <header className='flex flex-col-reverse gap-6 sm:flex-row sm:items-start sm:justify-between'>
          <div className='min-w-0'>
            <h1 className='text-4xl md:text-5xl font-bold tracking-tight text-foreground'>
              {cv.name}
            </h1>
            <p className='mt-2 text-lg text-muted-foreground'>{cv.tagline}</p>
            <div className='mt-4 space-y-1 text-muted-foreground'>
              <p>
                {cv.location} ·{' '}
                <a
                  href={`tel:${cv.phone.replaceAll(' ', '')}`}
                  className={link}
                >
                  {cv.phone}
                </a>{' '}
                ·{' '}
                <a href={`mailto:${cv.email}`} className={link}>
                  {cv.email}
                </a>
              </p>
              <p>
                {[site, ...profiles].map((item, i) => (
                  <span key={item.href}>
                    {i > 0 && ' · '}
                    <a
                      href={item.href}
                      target='_blank'
                      rel='noopener noreferrer'
                      className={link}
                    >
                      {item.label}
                    </a>
                  </span>
                ))}
              </p>
              <p>{statusLine(cv.status)}</p>
            </div>
          </div>

          <Image
            src={cv.photo}
            alt={`Photo of ${cv.name}`}
            width={144}
            height={144}
            sizes='144px'
            priority
            className='size-28 md:size-36 shrink-0 rounded-md object-cover'
          />
        </header>

        <div className='mt-6 flex flex-wrap items-center gap-x-6 gap-y-3'>
          <CvDownload />
          <Link href='/contactme' className={mutedLink}>
            contact <Chevron dir='right' />
          </Link>
        </div>

        <Section title='profile'>
          <div>
            <p className='text-foreground leading-relaxed'>{cv.profile}</p>
          </div>
        </Section>

        <Section title='skills'>
          {/* What I'm still learning in muted text after "learning:". */}
          <Rows
            rows={cv.skills.map(skill => ({
              label: skill.label,
              value: (
                <>
                  {skill.value}
                  {skill.learning && (
                    <span className='text-muted-foreground'>
                      {' '}
                      · learning: {skill.learning}
                    </span>
                  )}
                </>
              ),
            }))}
          />
        </Section>

        <Section title='education'>
          <div className='space-y-5'>
            {cv.education.map(entry => (
              <div key={entry.title}>
                <CvEntry entry={entry} />
              </div>
            ))}
          </div>
        </Section>

        <Section title='experience'>
          <div className='space-y-5'>
            {/* Then the site's earlier work, which the PDF leaves out. */}
            {[...cv.experience, ...userData.earlierWork].map(entry => (
              <div key={entry.title + entry.dates}>
                <CvEntry entry={entry} />
              </div>
            ))}
          </div>
        </Section>

        <Section title='projects'>
          <div className='space-y-6'>
            {cv.projects.map(project => (
              <div key={project.name}>
                <article>
                  <TitleLine
                    title={project.name}
                    org={project.stack.join(', ')}
                    dates={project.dates}
                  />
                  <a
                    href={project.link.href}
                    target='_blank'
                    rel='noopener noreferrer'
                    className={`${link} font-mono text-sm text-muted-foreground`}
                  >
                    {project.link.label}
                  </a>
                  <p className='mt-1.5 text-foreground leading-relaxed'>
                    {project.text}
                  </p>
                </article>
              </div>
            ))}
            <div>
              <p className='text-foreground leading-relaxed'>
                {cv.moreProjects.text} ·{' '}
                <a
                  href={cv.moreProjects.link.href}
                  target='_blank'
                  rel='noopener noreferrer'
                  className={link}
                >
                  {cv.moreProjects.link.label}
                </a>
              </p>
            </div>
          </div>
        </Section>

        <Section title='certifications'>
          <div>
            <ul className={`${bullets} text-foreground`}>
              {cv.certifications.map(item => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </Section>
      </div>
    </section>
  );
}
