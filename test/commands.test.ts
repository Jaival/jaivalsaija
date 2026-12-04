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
