import { describe, expect, test } from 'bun:test';
import { complete, run } from '@/utils/commands';
import userData from '@/utils/data';

const text = (input: string) => run(input).lines.map(line => line.text);

describe('run', () => {
  test('cd goes to a page by the name the prompt shows', () => {
    expect(run('cd about').action).toEqual({
      type: 'navigate',
      href: '/aboutme',
    });
    expect(run('cd site').action).toEqual({ type: 'navigate', href: '/site' });
  });

  test('cd takes shell spellings of a page and of home', () => {
    for (const input of ['cd ~/projects', 'cd /projects', 'cd projects/']) {
      expect(run(input).action).toEqual({
        type: 'navigate',
        href: '/projects',
      });
    }
    for (const input of ['cd', 'cd ~', 'cd ..', 'cd /']) {
      expect(run(input).action).toEqual({ type: 'navigate', href: '/' });
    }
  });

  test('cd to a missing page is a shell error, not a navigation', () => {
    const result = run('cd nope');
    expect(result.action).toBeUndefined();
    expect(result.lines).toEqual([
      { text: 'cd: nope: no such file or directory', tone: 'error' },
    ]);
  });

  test('help lists every command but sudo', () => {
    const lines = text('help').join('\n');
    for (const name of ['cd', 'ls', 'open cv', 'contact', 'theme', 'exit']) {
      expect(lines).toContain(name);
    }
    expect(lines).toContain('ls blog');
    expect(lines).toContain('tail blog');
    expect(lines).not.toContain('sudo');
  });

  test('open cv downloads the CV file', () => {
    expect(run('open cv').action).toEqual({
      type: 'download',
      href: userData.resumeUrl,
      filename: 'Jaival_Saija_CV.pdf',
    });
  });

  test('contact prints links, and does not open mail on its own', () => {
    const { lines, action } = run('contact');
    expect(action).toBeUndefined();
    expect(lines.map(line => line.href)).toEqual([
      `mailto:${userData.email}`,
      userData.socialLinks.linkedin,
      userData.socialLinks.github,
    ]);
  });

  test('theme switches a family or a mode', () => {
    expect(run('theme ice').action).toEqual({ type: 'family', family: 'ice' });
    expect(run('theme Dark').action).toEqual({ type: 'mode', mode: 'dark' });
    expect(run('theme pink').action).toBeUndefined();
  });

  test('sudo hire opens mail; any other sudo is refused', () => {
    expect(run('sudo hire').action).toEqual({
      type: 'mail',
      subject: 'Working student role',
    });
    expect(run('sudo rm -rf /').action).toBeUndefined();
    expect(text('sudo rm -rf /')[0]).toContain('not allowed. Try sudo hire');
  });

  test('an unknown command points at help', () => {
    expect(text('vim')).toEqual(['vim: command not found. Try help']);
  });

  test('blank input does nothing', () => {
    expect(run('   ')).toEqual({ lines: [] });
  });
});

// Newest first, as getBlog() orders them.
const posts = [
  { slug: 'kubernetes-lab', title: 'A Kubernetes lab', date: '2026-11-20' },
  { slug: 'jobhunt-agent-v2', title: 'jobhunt-agent v2', date: '2026-10-22' },
  { slug: 'jobhunt-agent-v1', title: 'jobhunt-agent v1', date: '2026-09-01' },
  { slug: 'dockerizing', title: 'Dockerizing', date: '2026-08-15' },
];

describe('blog', () => {
  test('ls blog lists every post as a link, newest first', () => {
    for (const input of ['ls blog', 'ls blog/', 'ls ~/blog']) {
      const { lines } = run(input, posts);
      expect(lines.map(line => line.href)).toEqual(
        posts.map(post => `/blog/${post.slug}`),
      );
    }
    expect(run('ls blog', posts).lines[0].text).toContain('kubernetes-lab');
  });

  test('tail blog shows the three newest posts', () => {
    const { lines } = run('tail blog', posts);
    expect(lines.map(line => line.href)).toEqual([
      '/blog/kubernetes-lab',
      '/blog/jobhunt-agent-v2',
      '/blog/jobhunt-agent-v1',
    ]);
    expect(lines[0].text).toContain('A Kubernetes lab');
  });

  test('tail without blog is an error', () => {
    expect(run('tail', posts).lines[0].tone).toBe('error');
  });

  test('cd blog/<slug> opens the post; a missing slug is an error', () => {
    for (const input of ['cd blog/dockerizing', 'cd ~/blog/dockerizing/']) {
      expect(run(input, posts).action).toEqual({
        type: 'navigate',
        href: '/blog/dockerizing',
      });
    }
    const missing = run('cd blog/nope', posts);
    expect(missing.action).toBeUndefined();
    expect(missing.lines[0].text).toBe(
      'cd: blog/nope: no such file or directory',
    );
  });

  test('cd blog still opens the blog index', () => {
    expect(run('cd blog', posts).action).toEqual({
      type: 'navigate',
      href: '/blog',
    });
  });

  test('tab completes a post slug after blog/', () => {
    expect(complete('cd blog/k', posts)).toBe('cd blog/kubernetes-lab');
    expect(complete('cd blog/d', posts)).toBe('cd blog/dockerizing');
    // Two fit: complete the shared part, like a shell.
    expect(complete('cd blog/j', posts)).toBe('cd blog/jobhunt-agent-v');
    expect(complete('ls b', posts)).toBe('ls blog');
    expect(complete('tail b', posts)).toBe('tail blog');
  });
});

describe('complete', () => {
  test('completes a command name when one fits', () => {
    expect(complete('he')).toBe('help ');
    expect(complete('th')).toBe('theme ');
  });

  test('completes an argument when one fits', () => {
    expect(complete('cd pro')).toBe('cd projects');
    expect(complete('theme g')).toBe('theme green');
    expect(complete('sudo h')).toBe('sudo hire');
  });

  test('leaves the input alone when nothing or several fit', () => {
    expect(complete('c')).toBe('c');
    expect(complete('cd c')).toBe('cd c');
    expect(complete('xyz')).toBe('xyz');
  });
});
