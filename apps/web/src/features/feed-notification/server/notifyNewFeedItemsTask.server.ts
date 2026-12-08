import { defineTask } from 'nitro/task';
import { dispatchNotifyWorkflow } from './dispatchNotifyWorkflow.server';

export default defineTask({
  meta: {
    name: 'feed:notify',
    description: 'Dispatch the workflow that notifies new feed items',
  },
  async run() {
    const token = process.env.FEED_NOTIFICATION_GITHUB_TOKEN;

    if (!token) {
      throw new Error('FEED_NOTIFICATION_GITHUB_TOKEN is not set.');
    }

    await dispatchNotifyWorkflow(token);

    return { result: 'dispatched' };
  },
});
