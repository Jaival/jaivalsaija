// Link arrows. Obel Mono has no arrow glyphs, so ← → ↓ came from a fallback
// font and sat at a different size and weight. A stroked chevron follows the
// text: 1em wide, currentColor, so it takes the link's hover colour too.

const paths = {
  left: 'M15 5l-7 7 7 7',
  right: 'M9 5l7 7-7 7',
  down: 'M5 9l7 7 7-7',
} as const;

export default function Chevron({ dir }: { dir: keyof typeof paths }) {
  return (
    <svg
      aria-hidden
      viewBox='0 0 24 24'
      fill='none'
      stroke='currentColor'
      strokeWidth={2.5}
      strokeLinecap='round'
      strokeLinejoin='round'
      className='inline-block size-[1em] shrink-0 align-[-0.125em]'
    >
      <path d={paths[dir]} />
    </svg>
  );
}
