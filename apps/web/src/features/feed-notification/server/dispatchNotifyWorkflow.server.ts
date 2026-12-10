import {
  GITHUB_API_HEADERS,
  GITHUB_API_URL,
  GITHUB_REPOSITORY_NAME,
  GITHUB_REPOSITORY_OWNER,
} from '../constants/github';

const WORKFLOW_DISPATCH_URL = `${GITHUB_API_URL}/repos/${GITHUB_REPOSITORY_OWNER}/${GITHUB_REPOSITORY_NAME}/actions/workflows/notify-new-feed-items.yml/dispatches`;

export async function dispatchNotifyWorkflow(
  token: string,
  fetcher: typeof fetch = fetch,
): Promise<void> {
  const response = await fetcher(WORKFLOW_DISPATCH_URL, {
    method: 'POST',
    headers: { ...GITHUB_API_HEADERS, Authorization: `Bearer ${token}` },
    body: JSON.stringify({ ref: 'main', inputs: { mode: 'notify' } }),
  });

  if (!response.ok) {
    throw new Error(
      `Unable to dispatch the notify workflow: HTTP ${response.status}`,
    );
  }
}
