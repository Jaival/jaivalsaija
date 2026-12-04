import { Fragment, type CSSProperties, type ReactNode } from 'react';

// The shared parts of the site's look: plain sans text, small muted mono
// labels, rows split by thin top rules and the date in mono at the right.
// Every page builds from these; /cv is the reference build. Mono text is never
// below text-sm (14 px), so it stays readable.

/** A blinking block cursor. Still under reduced motion. */
export function Cursor() {
  return (
    <span
      aria-hidden
      className='animate-blink ml-1 inline-block h-[1.1em] w-[0.55em] translate-y-[0.2em] bg-primary'
    />
  );
}

/**
 * A section label: small, muted, lowercase mono. On a sub-page the first one
 * is the page's `<h1>`, set as a sans title instead.
 */
export function SectionLabel({
  as: Heading = 'h2',
  command,
  count,
  children,
  className = '',
}: {
  as?: 'h1' | 'h2';
  /**
   * The shell command that would print this section, shown as `$ command`
   * in place of the label. Screen readers still get the plain label.
   */
  command?: string;
  /** Muted number after the label, e.g. how many projects follow. */
  count?: number;
  children: ReactNode;
  className?: string;
}) {
  // A page title outranks the entry titles under it (text-lg), and may wrap:
  // a long series title is wider than a phone.
  const style =
    Heading === 'h1'
      ? 'mb-6 text-3xl md:text-4xl font-semibold tracking-tight text-balance text-foreground'
      : 'mb-3 font-mono text-sm font-medium tracking-wide lowercase text-muted-foreground break-words';
  return (
    <Heading className={`${style} ${className}`}>
      {command ? (
        <>
          <span aria-hidden>
            <span className='text-primary'>$</span> {command}
          </span>
          <span className='sr-only'>{children}</span>
        </>
      ) : (
        children
      )}
      {/* The space keeps the accessible name "Projects 7", not "Projects7". */}
      {count !== undefined && ' '}
      {count !== undefined && (
        <span className='ml-2.5 font-mono text-sm font-normal text-muted-foreground'>
          {count}
        </span>
      )}
    </Heading>
  );
}

/**
 * A semibold title, `·` and the org or stack in muted text, and the date in
 * mono at the right edge. On phones the date goes under the title.
 */
export function TitleLine({
  as: Heading = 'h3',
  title,
  org,
  dates,
}: {
  /** `h2` for rows that follow the page's h1 with no section label between. */
  as?: 'h2' | 'h3';
  title: ReactNode;
  org?: ReactNode;
  dates: string;
}) {
  return (
    <div className='flex flex-col gap-x-6 sm:flex-row sm:items-baseline sm:justify-between'>
      <Heading className='text-lg text-foreground'>
        <span className='font-semibold'>{title}</span>
        {org && <span className='text-muted-foreground'> · {org}</span>}
      </Heading>
      <p className='shrink-0 font-mono text-sm whitespace-nowrap text-muted-foreground'>
        {dates}
      </p>
    </div>
  );
}

export interface Row {
  label: string;
  value: ReactNode;
}

/**
 * Label/value rows as a definition list, each under a thin top rule: a muted
 * label column and a plain value. The label column is 11rem wide unless
 * `labelWidth` says otherwise; on phones the label sits above its value.
 */
export function Rows({
  rows,
  labelWidth,
  className = '',
}: {
  rows: Row[];
  /** A CSS length for the label column, e.g. '6rem'. */
  labelWidth?: string;
  className?: string;
}) {
  return (
    <dl
      className={className}
      style={
        labelWidth
          ? ({ '--label-width': labelWidth } as CSSProperties)
          : undefined
      }
    >
      {rows.map(row => (
        <div
          key={row.label}
          className='grid gap-x-6 gap-y-0.5 border-t border-border py-3 sm:grid-cols-[var(--label-width,11rem)_minmax(0,1fr)]'
        >
          <dt className='pt-0.5 text-sm text-muted-foreground'>{row.label}</dt>
          <dd className='text-foreground'>{row.value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** A job or a project: a thin rule above it. */
export function RuledRow({
  as: Element = 'article',
  children,
  className = '',
}: {
  as?: 'article' | 'div' | 'li';
  children: ReactNode;
  className?: string;
}) {
  return (
    <Element className={`border-t border-border pt-4 ${className}`}>
      {children}
    </Element>
  );
}

/**
 * A blog row's kind (`release`, `update`) as plain muted mono text. The real
 * space after it keeps a heading's accessible name "release jobhunt-agent…",
 * not "releasejobhunt-agent…". A flex parent drops that space, so it passes a
 * wider margin instead.
 */
export function KindTag({
  children,
  className = 'mr-1',
}: {
  children: string;
  className?: string;
}) {
  return (
    <>
      <span
        className={`font-mono text-sm font-medium text-muted-foreground lowercase ${className}`}
      >
        {children}
      </span>{' '}
    </>
  );
}

/**
 * `https://github.com/Jaival/x` → `github.com/Jaival/x`, as the CV writes it.
 * A phone can wrap a long one after a slash, never inside a name.
 */
export function BareUrl({ url }: { url: string }) {
  const parts = url
    .replace(/^https?:\/\//, '')
    .replace(/\/$/, '')
    .split('/');
  return parts.map((part, i) => (
    <Fragment key={i}>
      {i > 0 && (
        <>
          /<wbr />
        </>
      )}
      {part}
    </Fragment>
  ));
}
