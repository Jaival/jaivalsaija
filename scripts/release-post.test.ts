import { describe, expect, test } from 'bun:test';
import { postSlug, releasePost, tagGuide } from './release-post';

const guide = `export const metadata = {
  title: 'Setting up jobhunt-agent',
  date: '2026-10-22',
  updated: '2026-11-08',
  changes:
    'v1.1.0: optional settings to keep your own fonts, and Claude\\'s phrases',
  summary: 'A routine.',
  type: 'post',
  release: '1.1.0',
};

It always describes the current release, v1.1.0.
`;

describe('release post scaffold', () => {
  test('the slug matches the existing release posts', () => {
    expect(postSlug('2.0.0')).toBe('jobhunt-agent-v2-0-0');
  });

  test('tagging the guide sets its metadata and leaves the body', () => {
    const tagged = tagGuide(guide, '2.0.0', '2026-11-24');
    expect(tagged).toContain("  updated: '2026-11-24',\n");
    expect(tagged).toContain("  release: '2.0.0',\n");
    expect(tagged).toContain("  changes: 'v2.0.0: TODO(release-post)',\n");
    expect(tagged).toContain("  summary: 'A routine.',\n");
    expect(tagged).toContain('the current release, v1.1.0.');
  });

  test('a guide without `updated` fails', () => {
    expect(() =>
      tagGuide(guide.replace(/ {2}updated.*\n/, ''), '2.0.0', '2026-11-24'),
    ).toThrow('`updated`');
  });

  test('the release post is a series part tagged with the release', () => {
    const post = releasePost('2.0.0', '2026-11-24');
    expect(post).toContain("  series: 'jobhunt-agent',\n");
    expect(post).toContain("  release: '2.0.0',\n");
    expect(post).toContain("  date: '2026-11-24',\n");
  });
});
