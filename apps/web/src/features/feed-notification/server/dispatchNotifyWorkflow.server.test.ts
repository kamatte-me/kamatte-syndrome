import { describe, expect, it, vi } from 'vitest';
import { dispatchNotifyWorkflow } from './dispatchNotifyWorkflow.server';

describe('dispatchNotifyWorkflow', () => {
  it('dispatches the notify workflow on main in notify mode', async () => {
    const fetcher = vi.fn<typeof fetch>(
      async () => new Response('{}', { status: 200 }),
    );

    await dispatchNotifyWorkflow('test-token', fetcher);

    expect(fetcher).toHaveBeenCalledTimes(1);
    const [url, init] = fetcher.mock.calls[0] ?? [];
    expect(url).toBe(
      'https://api.github.com/repos/kamatte-me/kamatte-syndrome/actions/workflows/notify-new-feed-items.yml/dispatches',
    );
    expect(init?.method).toBe('POST');
    expect(new Headers(init?.headers).get('Authorization')).toBe(
      'Bearer test-token',
    );
    expect(new Headers(init?.headers).get('User-Agent')).toBe(
      'kamatte-syndrome-feed-notification',
    );
    expect(JSON.parse(String(init?.body))).toEqual({
      ref: 'main',
      inputs: { mode: 'notify' },
    });
  });

  it('fails when GitHub rejects the dispatch without leaking the token', async () => {
    const fetcher = vi.fn<typeof fetch>(
      async () => new Response('Bad credentials', { status: 401 }),
    );

    const dispatch = dispatchNotifyWorkflow('test-token', fetcher);

    await expect(dispatch).rejects.toThrow(
      'Unable to dispatch the notify workflow: HTTP 401',
    );
    await expect(dispatch).rejects.not.toThrow('test-token');
  });
});
