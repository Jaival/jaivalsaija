import type { ReactNode } from 'react';

// The Editorial page head, shared by /blog, /projects, /aboutme, /contactme
// and home: a mono kicker, a two-line headline with the second line in the
// primary colour, then a deck paragraph beside a facts list.
// DESIGN.md, "Page restyle", has the prototypes and the reasoning.

/** Small uppercase mono line above a headline or a lead story's title. */
export const kicker =
  'font-mono text-sm uppercase tracking-[0.12em] text-muted-foreground';

/** An underlined link in running text or a facts list. */
export const textLink =
  'underline decoration-border underline-offset-4 transition-colors duration-200 ease-out hover:text-primary hover:decoration-primary';

export type Fact = [term: string, value: ReactNode];

/**
 * Term/value pairs in mono beside a rule. Inline puts each pair on one line
 * (/blog); stacked puts the value under its term (home's status, where the
 * values are long).
 */
export function Facts({
  facts,
  stacked = false,
  label,
}: {
  facts: Fact[];
  stacked?: boolean;
  /** A `$ command` line above the list, as SectionLabel shows it. */
  label?: string;
}) {
  return (
    <div className='border-l border-border pl-4 font-mono text-sm text-muted-foreground'>
      {label && (
        <p aria-hidden className='mb-2'>
          <span className='text-primary'>$</span> {label}
        </p>
      )}
      <dl className={stacked ? 'space-y-2 leading-relaxed' : 'leading-7'}>
        {facts.map(([term, value]) => (
          <div key={term}>
            <dt className={`text-foreground ${stacked ? '' : 'inline'}`}>
              {term}
            </dt>{' '}
            <dd className={stacked ? '' : 'inline'}>{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export function PageHeader({
  kicker: kickerText,
  title: [first, second],
  deck,
  facts,
  factsLabel,
  stackedFacts,
  titleClassName = '',
  afterTitle,
  children,
}: {
  kicker: ReactNode;
  /** The two headline lines; the second is set in the primary colour. */
  title: [string, string];
  deck: ReactNode;
  facts: Fact[];
  factsLabel?: string;
  stackedFacts?: boolean;
  /** Extra classes for the h1, e.g. home's `animate-enter`. */
  titleClassName?: string;
  /** Between the headline and the deck: contact's email address. */
  afterTitle?: ReactNode;
  /** Under the deck, in the same column: home's CV button. */
  children?: ReactNode;
}) {
  return (
    <header>
      <p className={kicker}>{kickerText}</p>
      <h1
        className={`mt-6 text-5xl md:text-7xl font-semibold leading-[0.95] tracking-[-0.035em] text-foreground text-balance ${titleClassName}`}
      >
        {first}
        <br />
        <span className='text-primary'>{second}</span>
      </h1>
      {afterTitle}
      <div className='mt-8 grid gap-8 md:grid-cols-[1.4fr_1fr]'>
        <div>
          <p className='text-lg leading-relaxed text-foreground text-pretty'>
            {deck}
          </p>
          {children}
        </div>
        <Facts facts={facts} label={factsLabel} stacked={stackedFacts} />
      </div>
    </header>
  );
}
