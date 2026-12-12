import { describe, expect, it, vi } from 'vitest';

const createFeed = vi.hoisted(() => vi.fn());

vi.mock('@/features/feed/server/feed.server', () => ({ createFeed }));

import { Route } from './feed[.]xml';

describe('/feed.xml', () => {
  it('responds to GET with the cacheable Atom feed', async () => {
    createFeed.mockResolvedValue('<feed />');

    const handlers = Route.options.server?.handlers as {
      GET: () => Promise<Response>;
    };
    const response = await handlers.GET();

    expect(await response.text()).toBe('<feed />');
    expect(response.headers.get('Content-Type')).toBe(
      'application/atom+xml; charset=utf-8',
    );
    expect(response.headers.get('Cache-Control')).toBe(
      'public, max-age=0, s-maxage=600',
    );
  });
});
