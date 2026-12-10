import {
  GITHUB_API_HEADERS,
  GITHUB_API_URL,
  GITHUB_REPOSITORY_NAME,
  GITHUB_REPOSITORY_OWNER,
} from '../constants/github';

const INSTALLATION_URL = `${GITHUB_API_URL}/repos/${GITHUB_REPOSITORY_OWNER}/${GITHUB_REPOSITORY_NAME}/installation`;

async function readProperty(
  response: Response,
  property: string,
): Promise<unknown> {
  const body: unknown = await response.json();

  return typeof body === 'object' && body !== null && property in body
    ? (body as Record<string, unknown>)[property]
    : undefined;
}

export async function createInstallationAccessToken(
  appJwt: string,
  fetcher: typeof fetch = fetch,
): Promise<string> {
  const headers = { ...GITHUB_API_HEADERS, Authorization: `Bearer ${appJwt}` };
  const installationResponse = await fetcher(INSTALLATION_URL, { headers });

  if (!installationResponse.ok) {
    throw new Error(
      `Unable to find the GitHub App installation: HTTP ${installationResponse.status}`,
    );
  }

  const installationId = await readProperty(installationResponse, 'id');

  if (typeof installationId !== 'number') {
    throw new Error('The GitHub App installation has no id.');
  }

  const tokenResponse = await fetcher(
    `${GITHUB_API_URL}/app/installations/${installationId}/access_tokens`,
    {
      method: 'POST',
      headers,
      body: JSON.stringify({
        repositories: [GITHUB_REPOSITORY_NAME],
        permissions: { actions: 'write' },
      }),
    },
  );

  if (!tokenResponse.ok) {
    throw new Error(
      `Unable to create an installation access token: HTTP ${tokenResponse.status}`,
    );
  }

  const token = await readProperty(tokenResponse, 'token');

  if (typeof token !== 'string' || token === '') {
    throw new Error('The installation access token response has no token.');
  }

  return token;
}
