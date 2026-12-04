import { Metadata } from 'next';
import Link from 'next/link';
import { SectionLabel } from '@/components/pipeline';
import MissingPath from '@/components/missingPath';
import { buttonPrimary } from '@/utils/buttons';

export const metadata: Metadata = {
  title: 'Not found - Jaival Saija',
};

// A shell's error for a path that isn't there, under the title.
export default function NotFound() {
  return (
    <section className='min-h-[70svh] pt-10 md:pt-16 pb-20'>
      <div className='max-w-4xl mx-auto px-4 md:px-8'>
        <SectionLabel as='h1'>Not found</SectionLabel>
        <p className='font-mono text-sm text-muted-foreground break-words'>
          cd: <MissingPath />: no such file or directory
        </p>
        <p className='mt-4 text-foreground leading-relaxed'>
          This page doesn&apos;t exist, or it moved.
        </p>
        <Link href='/' className={`mt-6 ${buttonPrimary}`}>
          Back to home
        </Link>
      </div>
    </section>
  );
}
