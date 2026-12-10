import { describe, expect, it, vi } from 'vitest';
import { createInstallationAccessToken } from './createInstallationAccessToken.server';

function createFetcher(...responses: Response[]) {
  const fetcher = vi.fn<typeof fetch>();

  for (const response of responses) {
    fetcher.mockResolvedValueOnce(response);
  }

  return fetcher;
}

describe('createInstallationAccessToken', () => {
  it('creates a token limited to Actions write access on the repository', async () => {
    const fetcher = createFetcher(
      Response.json({ id: 123 }),
      Response.json({ token: 'installation-token' }, { status: 201 }),
    );

    await expect(
      createInstallationAccessToken('app-jwt', fetcher),
    ).resolves.toBe('installation-token');

    const [installationUrl, installationInit] = fetcher.mock.calls[0] ?? [];
    expect(installationUrl).toBe(
      'https://api.github.com/repos/kamatte-me/kamatte-syndrome/installation',
    );
    expect(new Headers(installationInit?.headers).get('Authorization')).toBe(
      'Bearer app-jwt',
    );

    const [tokenUrl, tokenInit] = fetcher.mock.calls[1] ?? [];
    expect(tokenUrl).toBe(
      'https://api.github.com/app/installations/123/access_tokens',
    );
    expect(tokenInit?.method).toBe('POST');
    expect(new Headers(tokenInit?.headers).get('Authorization')).toBe(
      'Bearer app-jwt',
    );
    expect(JSON.parse(String(tokenInit?.body))).toEqual({
      repositories: ['kamatte-syndrome'],
      permissions: { actions: 'write' },
    });
  });

  it('fails when the app is not installed on the repository', async () => {
    const fetcher = createFetcher(new Response('Not Found', { status: 404 }));

    const token = createInstallationAccessToken('app-jwt', fetcher);

    await expect(token).rejects.toThrow(
      'Unable to find the GitHub App installation: HTTP 404',
    );
    await expect(token).rejects.not.toThrow('app-jwt');
    expect(fetcher).toHaveBeenCalledTimes(1);
  });

  it('fails when GitHub refuses to create the token', async () => {
    const fetcher = createFetcher(
      Response.json({ id: 123 }),
      new Response('Unprocessable', { status: 422 }),
    );

    await expect(
      createInstallationAccessToken('app-jwt', fetcher),
    ).rejects.toThrow(
      'Unable to create an installation access token: HTTP 422',
    );
  });

  it('fails when the token response has no token', async () => {
    const fetcher = createFetcher(
      Response.json({ id: 123 }),
      Response.json({}, { status: 201 }),
    );

    await expect(
      createInstallationAccessToken('app-jwt', fetcher),
    ).rejects.toThrow('The installation access token response has no token.');
  });
});
