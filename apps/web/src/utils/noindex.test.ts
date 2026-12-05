import { describe, expect, it } from 'vitest';
import { createNoindexRobotsMeta, createNoindexVercelRoutes } from './noindex';

describe('createNoindexRobotsMeta', () => {
  it('returns a noindex robots meta tag for preview builds', () => {
    expect(createNoindexRobotsMeta(true)).toEqual([
      { name: 'robots', content: 'noindex' },
    ]);
  });

  it('returns no robots meta tag for production builds', () => {
    expect(createNoindexRobotsMeta(false)).toEqual([]);
  });
});

describe('createNoindexVercelRoutes', () => {
  it('adds X-Robots-Tag to every path and continues routing for preview builds', () => {
    expect(createNoindexVercelRoutes(true)).toEqual([
      {
        src: '/(.*)',
        headers: { 'X-Robots-Tag': 'noindex' },
        continue: true,
      },
    ]);
  });

  it('adds no Vercel routes for production builds', () => {
    expect(createNoindexVercelRoutes(false)).toEqual([]);
  });
});
