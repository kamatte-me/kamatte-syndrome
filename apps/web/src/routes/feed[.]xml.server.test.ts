import { describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  getPosts: vi.fn(),
  renderFeedContentHtml: vi.fn(),
}));

vi.mock('@/features/blog/server/getPosts.server', () => ({
  getPosts: mocks.getPosts,
}));

vi.mock('@/features/feed/server/feedContent.server', () => ({
  renderFeedContentHtml: mocks.renderFeedContentHtml,
}));

import { Route } from './feed[.]xml';

function createPost(index: number) {
  return {
    featuredImage: undefined,
    mdx: () => null,
    publishedAt: new Date(Date.UTC(2026, 0, index)),
    revisedAt: undefined,
    slug: `post-${String(index)}`,
    title: `Post ${String(index)}`,
  };
}

async function requestFeed() {
  const handlers = Route.options.server?.handlers as {
    GET: () => Promise<Response>;
  };

  return handlers.GET();
}

describe('/feed.xml', () => {
  it('responds with a cacheable Atom feed of the latest ten posts', async () => {
    const posts = Array.from({ length: 12 }, (_, index) =>
      createPost(12 - index),
    );
    mocks.getPosts.mockReturnValue(posts);
    mocks.renderFeedContentHtml.mockResolvedValue('<p>Post body</p>');

    const response = await requestFeed();
    const xml = await response.text();

    expect(response.headers.get('Content-Type')).toBe(
      'application/atom+xml; charset=utf-8',
    );
    expect(response.headers.get('Cache-Control')).toBe(
      'public, max-age=0, s-maxage=600',
    );
    expect(xml.match(/<entry>/g)).toHaveLength(10);
    expect(xml).toContain('<id>https://kamatte.me/blog/post-12</id>');
    expect(xml).not.toContain('https://kamatte.me/blog/post-2</id>');
    expect(xml).toContain('<updated>2026-01-12T00:00:00.000Z</updated>');
    expect(xml).toContain('<![CDATA[<p>Post body</p>]]>');
    expect(mocks.renderFeedContentHtml).toHaveBeenCalledWith(
      posts[0]?.mdx,
      'https://kamatte.me/blog/post-12',
    );
  });

  it('uses the revision date and the absolute featured image of a post', async () => {
    mocks.getPosts.mockReturnValue([
      {
        ...createPost(1),
        featuredImage: '/media/example.png',
        revisedAt: new Date('2026-02-01T00:00:00.000Z'),
      },
    ]);
    mocks.renderFeedContentHtml.mockResolvedValue('<p>Post body</p>');

    const xml = await (await requestFeed()).text();

    expect(xml).toContain('<updated>2026-02-01T00:00:00.000Z</updated>');
    expect(xml).toContain('<published>2026-01-01T00:00:00.000Z</published>');
    expect(xml).toContain('https://kamatte.me/media/example.png');
  });
});
