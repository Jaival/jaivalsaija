import ContactForm from '@/components/contactForm';
import { PageHeader, textLink } from '@/components/editorial';
import { SectionLabel } from '@/components/pipeline';
import userData from '@/utils/data';
import { cv } from '@/utils/cv';

// /contactme: the page head with the email address at headline size, the
// ways to reach me as an escalation policy (fastest first), then the form.
// The form is the only client part; everything else renders on the server.

// These go to mail or other sites, never to a route, so plain <a>s.
const external = { target: '_blank', rel: 'noopener noreferrer' } as const;

export default function ContactMe() {
  const { email, githubUsername, socialLinks, resumeUrl } = userData;
  // 'https://www.linkedin.com/in/jaivalsaija/' → 'in/jaivalsaija'
  const linkedinHandle = new URL(socialLinks.linkedin).pathname.replace(
    /^\/|\/$/g,
    '',
  );

  const steps = [
    {
      level: 'L1',
      link: (
        <a className={textLink} href={`mailto:${email}`}>
          Email
        </a>
      ),
      note: 'Fastest. Usually answered the same day.',
      time: '< 24 h',
    },
    {
      level: 'L2',
      link: (
        <a className={textLink} href={socialLinks.linkedin} {...external}>
          LinkedIn · {linkedinHandle}
        </a>
      ),
      note: "If that's easier for you.",
      time: '1–2 days',
    },
    {
      level: 'L3',
      link: (
        <a className={textLink} href={socialLinks.github} {...external}>
          GitHub · {githubUsername}
        </a>
      ),
      note: 'Read the code first, if you like.',
      time: 'async',
    },
    {
      level: '↓',
      // A static file, so a plain <a>; Link would try a client route.
      link: (
        <a className={textLink} href={resumeUrl} download='Jaival_Saija_CV.pdf'>
          cv.pdf
        </a>
      ),
      note: 'Two pages, the same facts as /cv.',
      time: 'download',
    },
  ];

  return (
    <section className='min-h-svh pt-10 md:pt-16 pb-20'>
      <div className='max-w-4xl mx-auto px-4 md:px-8'>
        <PageHeader
          kicker='~/contact · reply within a day · Kaiserslautern'
          title={['Write to me.', 'I do answer.']}
          afterTitle={
            <a
              href={`mailto:${email}`}
              className='mt-8 inline-block break-all text-3xl md:text-5xl font-semibold leading-tight tracking-tight text-foreground underline decoration-border decoration-2 underline-offset-8 transition-colors duration-200 ease-out hover:text-primary hover:decoration-primary'
            >
              {email}
            </a>
          }
          deck="Mail reaches me fastest, usually within a day. I'm looking for a working student or junior role in DevOps, cloud or platform, anywhere in Germany."
          stackedFacts
          facts={[
            ['Hours', cv.status.hours],
            ['Start', cv.status.start],
            ['Move', cv.status.relocation],
          ]}
        />

        <section className='mt-14'>
          <SectionLabel command='cat escalation.yaml'>
            ways to reach me
          </SectionLabel>
          <ol className='border-b border-border'>
            {steps.map(step => (
              <li
                key={step.level}
                className='grid grid-cols-[2.5rem_minmax(0,1fr)] items-baseline gap-x-4 border-t border-border py-4 sm:grid-cols-[2.5rem_minmax(0,1fr)_auto]'
              >
                <span aria-hidden className='font-mono text-sm text-primary'>
                  {step.level}
                </span>
                <div>
                  <h3 className='text-xl font-semibold text-foreground'>
                    {step.link}
                  </h3>
                  <p className='mt-0.5 text-muted-foreground'>{step.note}</p>
                </div>
                <p className='col-start-2 font-mono text-sm text-muted-foreground sm:col-start-3'>
                  {step.time}
                </p>
              </li>
            ))}
          </ol>
        </section>

        <section className='mt-14'>
          <SectionLabel command='mail --compose'>write a message</SectionLabel>
          <div className='max-w-2xl'>
            <ContactForm />
          </div>
        </section>
      </div>
    </section>
  );
}
