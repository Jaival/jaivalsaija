import { describe, expect, test } from 'bun:test';
import { ciStatus, type WorkflowRun } from '@/utils/github';

const run = (
  sha: string,
  conclusion: string | null,
  name = 'CI',
): WorkflowRun => ({
  name,
  head_sha: `${sha}0000000000`,
  conclusion,
  run_started_at: '2026-11-21T19:54:15Z',
  html_url: `https://github.com/o/r/actions/runs/${sha}-${name}`,
});

describe('ciStatus', () => {
  test('no runs: no status', () => {
    expect(ciStatus([])).toBeUndefined();
  });

  test('every workflow of the newest commit passed', () => {
    expect(
      ciStatus([run('aaa', 'success'), run('aaa', 'success', 'Release')]),
    ).toEqual({
      passing: true,
      sha: 'aaa0000',
      day: '2026-11-21',
      url: 'https://github.com/o/r/actions/runs/aaa-CI',
    });
  });

  test('one failed workflow fails the commit and links to it', () => {
    const status = ciStatus([
      run('aaa', 'success'),
      run('aaa', 'failure', 'Release'),
    ]);
    expect(status?.passing).toBe(false);
    expect(status?.url).toBe('https://github.com/o/r/actions/runs/aaa-Release');
  });

  test('an older failed commit does not count', () => {
    expect(
      ciStatus([run('bbb', 'success'), run('aaa', 'failure')])?.passing,
    ).toBe(true);
  });

  test('cancelled and skipped runs are not failures', () => {
    expect(
      ciStatus([run('aaa', 'cancelled'), run('aaa', 'skipped', 'Deploy')])
        ?.passing,
    ).toBe(true);
  });
});
