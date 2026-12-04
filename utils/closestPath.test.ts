import { describe, expect, test } from 'bun:test';
import { closestPath } from '@/utils/closestPath';

const paths = [
  '/',
  '/aboutme',
  '/projects',
  '/contactme',
  '/cv',
  '/blog',
  '/blog/kubernetes-lab-started',
  '/blog/dockerizing-invoicely',
];

describe('closestPath', () => {
  test.each([
    ['/about', '/aboutme'],
    ['/contact', '/contactme'],
    ['/project', '/projects'],
    ['/Projects/', '/projects'],
    ['/blgo', '/blog'],
    ['/blog/kubernetes-lab', '/blog/kubernetes-lab-started'],
    ['/blog/dockerising-invoicely', '/blog/dockerizing-invoicely'],
  ])('%s -> %s', (typed, expected) => {
    expect(closestPath(typed, paths)).toBe(expected);
  });

  test('nothing close: no suggestion', () => {
    expect(closestPath('/wp-admin/setup-config.php', paths)).toBeUndefined();
  });

  test('a known path is not suggested to itself', () => {
    expect(closestPath('/cv', paths)).toBeUndefined();
  });
});
