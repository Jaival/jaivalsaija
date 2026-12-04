import { z } from 'zod';

// Live CI status for the project rows, read from GitHub Actions when a page
// renders. Pages that use it revalidate hourly, so the status is at most an
// hour old, and a GitHub outage or rate limit only hides it.

/** Seconds between refetches. Pages that show CI revalidate at this rate. */
export const CI_REVALIDATE = 3600;

const runsSchema = z.object({
  workflow_runs: z.array(
    z.object({
      name: z.string(),
      head_sha: z.string(),
      conclusion: z.string().nullable(),
      run_started_at: z.string(),
      html_url: z.string(),
    }),
  ),
});

export type WorkflowRun = z.infer<typeof runsSchema>['workflow_runs'][number];

export interface CiStatus {
  passing: boolean;
  /** Short commit hash, 7 characters. */
  sha: string;
  /** Calendar day the run started, 'YYYY-MM-DD' (UTC). */
  day: string;
  /** The failed run when failing, else the newest run. */
  url: string;
}

// Cancelled, skipped and neutral runs say nothing about the code.
const failed = new Set(['failure', 'timed_out', 'startup_failure']);

/**
 * The status of the newest commit that has completed runs: failing if any
 * of its workflows failed. `runs` is newest first, as the API returns it.
 */
export function ciStatus(runs: WorkflowRun[]): CiStatus | undefined {
  const [newest] = runs;
  if (!newest) {
    return undefined;
  }
  const failure = runs.find(
    run => run.head_sha === newest.head_sha && failed.has(run.conclusion ?? ''),
  );
  return {
    passing: !failure,
    sha: newest.head_sha.slice(0, 7),
    day: newest.run_started_at.slice(0, 10),
    url: (failure ?? newest).html_url,
  };
}

/**
 * CI status of the push runs on `main` of a repo, from its GitHub URL.
 * Undefined when the repo has no runs, or GitHub can't be reached: the build
 * must not fail because GitHub is down. GITHUB_TOKEN, if set, raises the
 * rate limit (shared build IPs can hit the 60/hour anonymous one).
 */
export async function getCi(githubUrl: string): Promise<CiStatus | undefined> {
  const repo = new URL(githubUrl).pathname.replace(/^\/|\/$/g, '');
  const token = process.env.GITHUB_TOKEN;
  try {
    const res = await fetch(
      `https://api.github.com/repos/${repo}/actions/runs?branch=main&event=push&status=completed&exclude_pull_requests=true&per_page=20`,
      {
        headers: {
          Accept: 'application/vnd.github+json',
          'X-GitHub-Api-Version': '2022-11-28',
          ...(token && { Authorization: `Bearer ${token}` }),
        },
        next: { revalidate: CI_REVALIDATE },
      },
    );
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    return ciStatus(runsSchema.parse(await res.json()).workflow_runs);
  } catch (error) {
    console.warn(`CI status for ${repo} unavailable:`, error);
    return undefined;
  }
}
