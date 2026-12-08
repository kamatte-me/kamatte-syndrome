import { afterEach, describe, expect, it, vi } from 'vitest';
import notifyNewFeedItemsTask from './notifyNewFeedItemsTask.server';

const taskEvent = { name: 'feed:notify', payload: {}, context: {} };

describe('notifyNewFeedItemsTask', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it('dispatches the notify workflow with the configured token', async () => {
    const fetcher = vi.fn<typeof fetch>(
      async () => new Response('{}', { status: 200 }),
    );
    vi.stubGlobal('fetch', fetcher);
    vi.stubEnv('FEED_NOTIFICATION_GITHUB_TOKEN', 'test-token');

    await expect(notifyNewFeedItemsTask.run(taskEvent)).resolves.toEqual({
      result: 'dispatched',
    });

    const [, init] = fetcher.mock.calls[0] ?? [];
    expect(new Headers(init?.headers).get('Authorization')).toBe(
      'Bearer test-token',
    );
  });

  it('fails without calling GitHub when the token is not configured', async () => {
    const fetcher = vi.fn<typeof fetch>();
    vi.stubGlobal('fetch', fetcher);
    vi.stubEnv('FEED_NOTIFICATION_GITHUB_TOKEN', '');

    await expect(notifyNewFeedItemsTask.run(taskEvent)).rejects.toThrow(
      'FEED_NOTIFICATION_GITHUB_TOKEN is not set.',
    );
    expect(fetcher).not.toHaveBeenCalled();
  });
});
