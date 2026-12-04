/** Edit distance: inserts, deletes and swaps of one character each cost 1. */
function distance(a: string, b: string): number {
  let row = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) {
      next[j] = Math.min(
        row[j] + 1,
        next[j - 1] + 1,
        row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
    }
    row = next;
  }
  return row[b.length];
}

/**
 * The known path nearest to a mistyped one, like a shell's "did you mean",
 * or undefined when none is close: at most 3 edits, or a third of the
 * longer path for long slugs.
 */
export function closestPath(
  typed: string,
  paths: string[],
): string | undefined {
  const path = typed.toLowerCase().replace(/(.)\/+$/, '$1');
  let best: { path: string; edits: number } | undefined;
  for (const candidate of paths) {
    const edits = distance(path, candidate);
    const limit = Math.max(
      3,
      Math.floor(Math.max(path.length, candidate.length) / 3),
    );
    if (edits <= limit && (!best || edits < best.edits)) {
      best = { path: candidate, edits };
    }
  }
  // Routes are case-sensitive, so /Projects is a 404 worth a suggestion.
  return best?.path === typed ? undefined : best?.path;
}
