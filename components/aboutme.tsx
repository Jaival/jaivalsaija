import Link from 'next/link';
import Chevron from '@/components/chevron';
import { SectionLabel } from '@/components/pipeline';
import { mutedLink } from '@/utils/buttons';
import userData from '@/utils/data';

// /aboutme: the one-line lead and the story, the part no other page has.
// The status rows are on home and the skills on /cv, so this page ends with
// a link there instead of a copy of them.

export default function AboutMe() {
  const { about } = userData;

  return (
    <section className='min-h-svh pt-10 md:pt-16 pb-20'>
      <div className='max-w-4xl mx-auto px-4 md:px-8'>
        <div>
          <SectionLabel as='h1'>About</SectionLabel>
        </div>

        <p className='text-lg md:text-xl text-foreground leading-relaxed'>
          {about.title}
        </p>

        <section className='mt-12'>
          <SectionLabel command='cat story.md'>story</SectionLabel>
          <div className='space-y-4'>
            {about.description.map(paragraph => (
              <p key={paragraph} className='text-foreground leading-relaxed'>
                {paragraph}
              </p>
            ))}
          </div>
        </section>

        <Link href='/cv' className={`mt-10 inline-block ${mutedLink}`}>
          skills, jobs and education in the cv <Chevron dir='right' />
        </Link>
      </div>
    </section>
  );
}
