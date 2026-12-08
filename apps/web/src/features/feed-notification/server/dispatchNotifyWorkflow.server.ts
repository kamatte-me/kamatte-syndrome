const WORKFLOW_DISPATCH_URL =
  'https://api.github.com/repos/kamatte-me/kamatte-syndrome/actions/workflows/notify-new-feed-items.yml/dispatches';

export async function dispatchNotifyWorkflow(
  token: string,
  fetcher: typeof fetch = fetch,
): Promise<void> {
  const response = await fetcher(WORKFLOW_DISPATCH_URL, {
    method: 'POST',
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      'User-Agent': 'kamatte-syndrome-feed-notification',
      'X-GitHub-Api-Version': '2026-03-10',
    },
    body: JSON.stringify({ ref: 'main', inputs: { mode: 'notify' } }),
  });

  if (!response.ok) {
    throw new Error(
      `Unable to dispatch the notify workflow: HTTP ${response.status}`,
    );
  }
}
