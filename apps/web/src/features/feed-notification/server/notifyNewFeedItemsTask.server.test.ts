import { generateKeyPairSync } from 'node:crypto';
import { afterEach, describe, expect, it, vi } from 'vitest';
import notifyNewFeedItemsTask from './notifyNewFeedItemsTask.server';

const taskEvent = { name: 'feed-notify', payload: {}, context: {} };
const { privateKey } = generateKeyPairSync('rsa', {
  modulusLength: 2048,
  privateKeyEncoding: { type: 'pkcs1', format: 'pem' },
  publicKeyEncoding: { type: 'spki', format: 'pem' },
});
const env = {
  FEED_NOTIFICATION_GITHUB_APP_CLIENT_ID: 'test-client-id',
  FEED_NOTIFICATION_GITHUB_APP_PRIVATE_KEY: privateKey,
  FEED_NOTIFICATION_GITHUB_APP_INSTALLATION_ID: '123',
};

function stubEnv(overrides: Partial<typeof env> = {}) {
  for (const [name, value] of Object.entries({ ...env, ...overrides })) {
    vi.stubEnv(name, value);
  }
}

describe('notifyNewFeedItemsTask', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it('dispatches the notify workflow with a token limited to Actions write access', async () => {
    const fetcher = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(
        Response.json(
          {
            token: 'installation-token',
            expires_at: '2026-12-11T01:00:00Z',
            permissions: { actions: 'write' },
            repository_selection: 'selected',
          },
          { status: 201 },
        ),
      )
      .mockResolvedValueOnce(new Response(null, { status: 204 }));
    vi.stubGlobal('fetch', fetcher);
    stubEnv();

    await expect(notifyNewFeedItemsTask.run(taskEvent)).resolves.toEqual({
      result: 'dispatched',
    });

    expect(fetcher).toHaveBeenCalledTimes(2);
    const [tokenUrl, tokenInit] = fetcher.mock.calls[0] ?? [];
    expect(tokenUrl).toBe(
      'https://api.github.com/app/installations/123/access_tokens',
    );
    expect(JSON.parse(String(tokenInit?.body))).toEqual({
      repositories: ['kamatte-syndrome'],
      permissions: { actions: 'write' },
    });
    const [dispatchUrl, dispatchInit] = fetcher.mock.calls[1] ?? [];
    expect(String(dispatchUrl)).toContain('/dispatches');
    expect(new Headers(dispatchInit?.headers).get('Authorization')).toBe(
      'Bearer installation-token',
    );
  });

  it('does not dispatch when GitHub refuses to create the token', async () => {
    const fetcher = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(
        Response.json({ message: 'Not Found' }, { status: 404 }),
      );
    vi.stubGlobal('fetch', fetcher);
    stubEnv();

    await expect(notifyNewFeedItemsTask.run(taskEvent)).rejects.toThrow();
    expect(fetcher).toHaveBeenCalledTimes(1);
  });

  it.each([
    'FEED_NOTIFICATION_GITHUB_APP_CLIENT_ID',
    'FEED_NOTIFICATION_GITHUB_APP_PRIVATE_KEY',
    'FEED_NOTIFICATION_GITHUB_APP_INSTALLATION_ID',
  ] as const)(
    'fails without calling GitHub when %s is not configured',
    async (name) => {
      const fetcher = vi.fn<typeof fetch>();
      vi.stubGlobal('fetch', fetcher);
      stubEnv({ [name]: '' });

      await expect(notifyNewFeedItemsTask.run(taskEvent)).rejects.toThrow(
        `${name} is not set.`,
      );
      expect(fetcher).not.toHaveBeenCalled();
    },
  );
});
