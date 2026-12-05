import type { Status } from '@/utils/projects';

const style = {
  ok: 'text-success',
  fail: 'text-destructive',
  wip: 'text-muted-foreground',
};
const mark = { ok: '✓', fail: '✗', wip: '○' };

/** A project's status in mono: "✓ ci passing", "○ in progress". */
export default function StatusText({
  status,
  className = '',
}: {
  status: Status;
  className?: string;
}) {
  return (
    <p className={`font-mono text-sm ${style[status.state]} ${className}`}>
      <span aria-hidden>{mark[status.state]} </span>
      {status.label}
    </p>
  );
}
