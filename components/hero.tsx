import { mutedLink } from '@/utils/buttons';
import Chevron from '@/components/chevron';
import Image from 'next/image';
import { Rows, SectionLabel } from '@/components/pipeline';
import { cv } from '@/utils/cv';
import userData from '@/utils/data';

/**
 * Home, above the fold: a small photo with who I am, the headline, the CV
 * download and a jump to the pipelines, then the status rows a recruiter
 * filters on. The only entrance is the headline's CSS fade, so all of it is
 * painted and readable before any JS arrives.
 */
export default function Hero() {
  const [degree] = cv.education;
  return (
    <>
      <header>
        <div className='flex items-center gap-4'>
          {/* The headshot is square, so the square box shows all of it. */}
          <Image
            src={userData.avatarUrl}
            alt={`Photo of ${userData.name}`}
            width={60}
            height={60}
            sizes='60px'
            loading='eager'
            fetchPriority='high'
            className='size-14 shrink-0 rounded-md object-cover md:size-[60px]'
          />
          <div className='min-w-0'>
            <p className='font-semibold text-foreground'>{userData.name}</p>
            <p className='text-sm text-muted-foreground'>
              {degree.title} student, {degree.org}
            </p>
          </div>
        </div>
        <h1 className='animate-enter mt-8 max-w-2xl text-4xl font-semibold tracking-tight text-balance text-foreground md:text-5xl md:leading-[1.08]'>
          {userData.headline}
        </h1>

        {/* The CV is a static file, so a plain <a>; Link would try a
          client-side route. */}
        <div className='mt-8 flex flex-wrap items-center gap-x-6 gap-y-3'>
          <a
            href={userData.resumeUrl}
            download='Jaival_Saija_CV.pdf'
            className='inline-flex h-11 items-center rounded-md bg-primary px-5 text-sm font-semibold text-primary-foreground transition-[background-color,scale] duration-[160ms] ease-out hover:bg-primary/90 active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background'
          >
            Download CV
          </a>
          <a href='#pipelines' className={mutedLink}>
            pipelines <Chevron dir='down' />
          </a>
        </div>
      </header>

      {/* Plain text in the HTML: ATS and screen readers get it as it is. */}
      <section className='mt-14'>
        <SectionLabel command='cat status'>status</SectionLabel>
        <Rows labelWidth='8rem' rows={userData.availability.facts} />
      </section>
    </>
  );
}
