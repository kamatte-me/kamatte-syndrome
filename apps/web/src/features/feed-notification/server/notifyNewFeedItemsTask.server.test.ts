import { generateKeyPairSync } from 'node:crypto';
import { afterEach, describe, expect, it, vi } from 'vitest';
import notifyNewFeedItemsTask from './notifyNewFeedItemsTask.server';

const taskEvent = { name: 'feed-notify', payload: {}, context: {} };
const { privateKey } = generateKeyPairSync('rsa', {
  modulusLength: 2048,
  privateKeyEncoding: { type: 'pkcs1', format: 'pem' },
  publicKeyEncoding: { type: 'spki', format: 'pem' },
});

describe('notifyNewFeedItemsTask', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it('dispatches the notify workflow with an installation access token', async () => {
    const fetcher = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(Response.json({ id: 123 }))
      .mockResolvedValueOnce(
        Response.json({ token: 'installation-token' }, { status: 201 }),
      )
      .mockResolvedValueOnce(new Response(null, { status: 204 }));
    vi.stubGlobal('fetch', fetcher);
    vi.stubEnv('FEED_NOTIFICATION_GITHUB_APP_CLIENT_ID', 'test-client-id');
    vi.stubEnv('FEED_NOTIFICATION_GITHUB_APP_PRIVATE_KEY', privateKey);

    await expect(notifyNewFeedItemsTask.run(taskEvent)).resolves.toEqual({
      result: 'dispatched',
    });

    expect(fetcher).toHaveBeenCalledTimes(3);
    const [dispatchUrl, dispatchInit] = fetcher.mock.calls[2] ?? [];
    expect(String(dispatchUrl)).toContain('/dispatches');
    expect(new Headers(dispatchInit?.headers).get('Authorization')).toBe(
      'Bearer installation-token',
    );
  });

  it.each([
    'FEED_NOTIFICATION_GITHUB_APP_CLIENT_ID',
    'FEED_NOTIFICATION_GITHUB_APP_PRIVATE_KEY',
  ])('fails without calling GitHub when %s is not configured', async (name) => {
    const fetcher = vi.fn<typeof fetch>();
    vi.stubGlobal('fetch', fetcher);
    vi.stubEnv('FEED_NOTIFICATION_GITHUB_APP_CLIENT_ID', 'test-client-id');
    vi.stubEnv('FEED_NOTIFICATION_GITHUB_APP_PRIVATE_KEY', privateKey);
    vi.stubEnv(name, '');

    await expect(notifyNewFeedItemsTask.run(taskEvent)).rejects.toThrow(
      `${name} is not set.`,
    );
    expect(fetcher).not.toHaveBeenCalled();
  });
});
