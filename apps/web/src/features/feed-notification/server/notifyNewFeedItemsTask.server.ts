import { defineTask } from 'nitro/task';
import { createAppJwt } from './createAppJwt.server';
import { createInstallationAccessToken } from './createInstallationAccessToken.server';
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
    const clientId = readRequiredEnv('FEED_NOTIFICATION_GITHUB_APP_CLIENT_ID');
    const privateKey = readRequiredEnv(
      'FEED_NOTIFICATION_GITHUB_APP_PRIVATE_KEY',
    );
    const token = await createInstallationAccessToken(
      createAppJwt(clientId, privateKey),
    );

    await dispatchNotifyWorkflow(token);

    return { result: 'dispatched' };
  },
});
