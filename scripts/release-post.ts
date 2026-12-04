// Scaffolds the blog changes for a jobhunt-agent release, the part that
// doesn't need writing: freeze the setup guide as its next history version,
// tag the guide with the release and create the release post with its
// metadata. Every line a person (or Claude) must write is marked TODO(release-post),
// and `--check` fails while one is left. A plain TODO is prose: the guide says it.
//
//   bun scripts/release-post.ts 2.0.0 2026-11-24
//   bun scripts/release-post.ts --check 2.0.0
import { existsSync, mkdirSync, readdirSync } from 'node:fs';
import path from 'node:path';

const SERIES = 'jobhunt-agent';
const GUIDE = 'jobhunt-agent-setup';
const CONTENT = path.join(import.meta.dir, '..', 'content');
export const TODO = 'TODO(release-post)';

/** '2.0.0' -> 'jobhunt-agent-v2-0-0', the slug of the release post. */
export const postSlug = (version: string) =>
  `${SERIES}-v${version.replaceAll('.', '-')}`;

/**
 * The guide as it describes `version`: `updated` and `release` set, and a
 * `changes` line left to write. The body still describes the old release.
 */
export function tagGuide(source: string, version: string, date: string) {
  const set = (text: string, key: string, value: string) => {
    // A long value sits on the line after its key.
    const field = new RegExp(`(\\n  ${key}:)\\s*'(?:[^'\\\\]|\\\\.)*',`);
    if (!field.test(text)) {
      throw new Error(`the guide's metadata has no \`${key}\``);
    }
    return text.replace(field, `$1 '${value}',`);
  };
  let text = set(source, 'updated', date);
  text = set(text, 'release', version);
  return set(text, 'changes', `v${version}: ${TODO}`);
}

/** The release post with its metadata and nothing written yet. */
export const releasePost = (version: string, date: string) => `\
export const metadata = {
  title: 'jobhunt-agent v${version}: ${TODO}',
  date: '${date}',
  summary: '${TODO}',
  type: 'post',
  series: '${SERIES}',
  release: '${version}',
};

${TODO}
`;

async function scaffold(version: string, date: string) {
  const post = path.join(CONTENT, 'posts', `${postSlug(version)}.mdx`);
  if (existsSync(post)) {
    throw new Error(`${post} already exists`);
  }
  const guidePath = path.join(CONTENT, 'posts', `${GUIDE}.mdx`);
  const guide = await Bun.file(guidePath).text();
  if (guide.includes(`release: '${version}'`)) {
    throw new Error(`the guide already describes ${version}`);
  }

  const historyDir = path.join(CONTENT, 'history', GUIDE);
  mkdirSync(historyDir, { recursive: true });
  const frozen = path.join(
    historyDir,
    `v${readdirSync(historyDir).length + 1}.mdx`,
  );
  await Bun.write(frozen, guide);
  await Bun.write(guidePath, tagGuide(guide, version, date));
  await Bun.write(post, releasePost(version, date));
  console.warn(`froze the guide as ${frozen}\nwrote ${post}`);
}

async function check(version: string) {
  const files = [
    path.join(CONTENT, 'posts', `${postSlug(version)}.mdx`),
    path.join(CONTENT, 'posts', `${GUIDE}.mdx`),
  ];
  const open = [];
  for (const file of files) {
    if ((await Bun.file(file).text()).includes(TODO)) {
      open.push(file);
    }
  }
  if (open.length > 0) {
    throw new Error(`${TODO} left in:\n${open.join('\n')}`);
  }
}

if (import.meta.main) {
  const args = Bun.argv.slice(2);
  const checkOnly = args[0] === '--check';
  const [version, date] = checkOnly ? args.slice(1) : args;
  if (!/^\d+\.\d+\.\d+$/.test(version ?? '')) {
    throw new Error(`version must look like 2.0.0, got ${version}`);
  }
  if (checkOnly) {
    await check(version);
  } else {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date ?? '')) {
      throw new Error(`date must look like 2026-11-24, got ${date}`);
    }
    await scaffold(version, date);
  }
}
