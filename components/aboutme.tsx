import Link from 'next/link';
import Chevron from '@/components/chevron';
import { PageHeader } from '@/components/editorial';
import { SectionLabel } from '@/components/pipeline';
import { mutedLink } from '@/utils/buttons';
import userData from '@/utils/data';

// /aboutme: the page head, then the story as `git log --reverse`: one commit
// per step on a rail, oldest first, the newest marked HEAD. The status rows
// are on home and the skills on /cv, so this page ends with a link there.

/**
 * A stable 7-character hex "hash" of a commit title. Decoration only, so
 * it's hidden from screen readers; a real hash would mean nothing here.
 */
function shortHash(text: string) {
  let hash = 0x811c9dc5;
  for (const char of text) {
    hash = Math.imul(hash ^ char.codePointAt(0)!, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, '0').slice(0, 7);
}

export default function AboutMe() {
  const { about } = userData;
  const last = about.story.length - 1;

  return (
    <section className='min-h-svh pt-10 md:pt-16 pb-20'>
      <div className='max-w-4xl mx-auto px-4 md:px-8'>
        <PageHeader
          kicker={`~/about · ${about.story.length} commits · HEAD in Kaiserslautern`}
          title={about.headline}
          deck={about.title}
          facts={about.facts.map(({ label, value }) => [label, value])}
        />

        <section className='mt-14'>
          <SectionLabel command='git log --reverse story.md'>
            story
          </SectionLabel>
          <ol className='border-t border-border pt-6'>
            {about.story.map((commit, i) => {
              const head = i === last;
              return (
                <li
                  key={commit.title}
                  className='grid grid-cols-[2rem_minmax(0,1fr)] gap-x-3'
                >
                  <div aria-hidden className='relative'>
                    <span
                      className={`absolute left-1/2 border-l border-border ${i === 0 ? 'top-3' : 'top-0'} ${head ? 'h-3' : 'bottom-0'}`}
                    />
                    <span
                      className={`relative mx-auto mt-1.5 block size-3 rounded-full border-2 border-primary ${head ? 'bg-primary' : 'bg-background'}`}
                    />
                  </div>
                  <div className={`min-w-0 ${head ? '' : 'pb-8'}`}>
                    <p className='font-mono text-sm text-muted-foreground'>
                      <span aria-hidden>
                        {head ? (
                          <>
                            <span className='text-primary'>HEAD</span> →{' '}
                            <span className='text-success'>main</span>
                          </>
                        ) : (
                          <span className='text-primary'>
                            {shortHash(commit.title)}
                          </span>
                        )}{' '}
                        ·{' '}
                      </span>
                      {commit.when} · {commit.where}
                    </p>
                    <h3 className='mt-1 text-xl font-semibold leading-snug tracking-tight text-foreground text-balance'>
                      {commit.title}
                    </h3>
                    <p className='mt-2 leading-relaxed text-foreground text-pretty'>
                      {commit.text}
                    </p>
                  </div>
                </li>
              );
            })}
          </ol>
        </section>

        <Link href='/cv' className={`mt-10 inline-block ${mutedLink}`}>
          skills, jobs and education in the cv <Chevron dir='right' />
        </Link>
      </div>
    </section>
  );
}
