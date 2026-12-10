import { createAppAuth } from '@octokit/auth-app';
import { defineTask } from 'nitro/task';
import { dispatchNotifyWorkflow } from './dispatchNotifyWorkflow.server';

function readRequiredEnv(name: string): string {
  const value = process.env[name];

  if (!value) {
    throw new Error(`${name} is not set.`);
  }

  return value;
}

export default defineTask({
  meta: {
    name: 'feed-notify',
    description: 'Dispatch the workflow that notifies new feed items',
  },
  async run() {
    const auth = createAppAuth({
      appId: readRequiredEnv('FEED_NOTIFICATION_GITHUB_APP_CLIENT_ID'),
      privateKey: readRequiredEnv('FEED_NOTIFICATION_GITHUB_APP_PRIVATE_KEY'),
      installationId: readRequiredEnv(
        'FEED_NOTIFICATION_GITHUB_APP_INSTALLATION_ID',
      ),
    });
    const { token } = await auth({
      type: 'installation',
      repositoryNames: ['kamatte-syndrome'],
      permissions: { actions: 'write' },
    });

    await dispatchNotifyWorkflow(token);

    return { result: 'dispatched' };
  },
});
