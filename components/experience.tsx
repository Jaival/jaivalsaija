import CvEntry from '@/components/cvEntry';
import { CommandLine, SectionLabel } from '@/components/pipeline';
import { cv } from '@/utils/cv';
import userData from '@/utils/data';

// /experience: the CV's experience and education, from utils/cv.ts like /cv.
// Newest first, so the career break sits above the jobs and the gap reads as
// explained before a recruiter sees the dates. The site's earlier work, which
// the CV leaves out, follows the CV's jobs.

export default function Experience() {
  return (
    <section className='min-h-svh pt-10 md:pt-16 pb-20'>
      <div className='max-w-4xl mx-auto px-4 md:px-8'>
        <div>
          <CommandLine className='mb-1'>$ git log --career</CommandLine>
          <SectionLabel as='h1'>experience</SectionLabel>
        </div>

        <div className='space-y-5'>
          {[...cv.experience, ...userData.earlierWork].map(entry => (
            <div key={entry.title + entry.dates}>
              <CvEntry entry={entry} as='h2' />
            </div>
          ))}
        </div>

        <section className='mt-12'>
          <SectionLabel>education</SectionLabel>
          <div className='space-y-5'>
            {cv.education.map(entry => (
              <div key={entry.title}>
                <CvEntry entry={entry} />
              </div>
            ))}
          </div>
        </section>
      </div>
    </section>
  );
}
