import { describe, expect, it, vi } from 'vitest';

const getPosts = vi.hoisted(() => vi.fn());

vi.mock('content-collections', () => ({
  allCultures: [
    { revisedAt: new Date('2026-03-01T00:00:00.000Z') },
    { revisedAt: new Date('2026-03-05T00:00:00.000Z') },
  ],
  allPortfolios: [{ revisedAt: new Date('2026-04-01T00:00:00.000Z') }],
  biography: { revisedAt: new Date('2026-01-01T00:00:00.000Z') },
  privacyPolicy: { revisedAt: new Date('2026-05-01T00:00:00.000Z') },
  skills: { revisedAt: new Date('2026-02-01T00:00:00.000Z') },
  terms: { revisedAt: new Date('2026-06-01T00:00:00.000Z') },
}));

vi.mock('@/features/blog/server/getPosts.server', () => ({ getPosts }));

import { Route } from './sitemap[.]xml';

async function requestSitemap() {
  const handlers = Route.options.server?.handlers as {
    GET: () => Promise<Response>;
  };

  return handlers.GET();
}

function findUrlEntry(xml: string, path: string) {
  return xml
    .split('<url>')
    .find((entry) => entry.includes(`<loc>https://kamatte.me${path}</loc>`));
}

describe('/sitemap.xml', () => {
  it('responds with a cacheable XML sitemap of the pages and posts', async () => {
    getPosts.mockReturnValue([
      {
        publishedAt: new Date('2026-07-03T00:00:00.000Z'),
        revisedAt: new Date('2026-07-10T00:00:00.000Z'),
        slug: 'latest-post',
      },
      {
        publishedAt: new Date('2026-07-01T00:00:00.000Z'),
        revisedAt: undefined,
        slug: 'older-post',
      },
    ]);

    const response = await requestSitemap();
    const xml = await response.text();

    expect(response.headers.get('Content-Type')).toBe(
      'application/xml; charset=utf-8',
    );
    expect(response.headers.get('Cache-Control')).toBe(
      'public, max-age=0, s-maxage=600',
    );

    for (const path of [
      '/',
      '/biography',
      '/portfolio',
      '/culture',
      '/subscribe',
      '/terms',
      '/privacy',
      '/blog',
      '/blog/latest-post',
      '/blog/older-post',
    ]) {
      expect(findUrlEntry(xml, path)).toBeDefined();
    }

    expect(findUrlEntry(xml, '/biography')).toContain('2026-02-01');
    expect(findUrlEntry(xml, '/culture')).toContain('2026-03-05');
    expect(findUrlEntry(xml, '/blog')).toContain('2026-07-03');
    expect(findUrlEntry(xml, '/blog/latest-post')).toContain('2026-07-10');
    expect(findUrlEntry(xml, '/blog/older-post')).toContain('2026-07-01');
  });

  it('omits the blog index lastmod when there are no posts', async () => {
    getPosts.mockReturnValue([]);

    const xml = await (await requestSitemap()).text();

    expect(findUrlEntry(xml, '/blog')).not.toContain('<lastmod>');
  });
});
