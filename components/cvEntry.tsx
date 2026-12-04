import { RuledRow, TitleLine } from '@/components/pipeline';
import type { CvEntry as Entry } from '@/utils/cv';

// One job, gap or degree from utils/cv.ts, as /cv shows it.

function EntryBody({ entry }: { entry: Entry }) {
  return (
    <>
      <TitleLine title={entry.title} org={entry.org} dates={entry.dates} />
      {entry.context && (
        <p className='mt-1 italic text-muted-foreground leading-relaxed'>
          {entry.context}
        </p>
      )}
      {entry.details && (
        <p className='mt-1 text-foreground leading-relaxed'>{entry.details}</p>
      )}
      {entry.bullets.length > 0 && (
        <ul className='mt-2 space-y-1.5 list-disc pl-5 marker:text-primary leading-relaxed'>
          {entry.bullets.map(item => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      )}
    </>
  );
}

/** Every entry sits under a thin rule, its title an h3 under a section label. */
export default function CvEntry({ entry }: { entry: Entry }) {
  return (
    <RuledRow>
      <EntryBody entry={entry} />
    </RuledRow>
  );
}
