import { createFileRoute } from '@tanstack/react-router';
import { createFeed } from '@/features/feed/server/feed.server';

export const Route = createFileRoute('/feed.xml')({
  server: {
    handlers: {
      GET: async () =>
        new Response(await createFeed(), {
          headers: {
            'Cache-Control': 'public, max-age=0, s-maxage=600',
            'Content-Type': 'application/atom+xml; charset=utf-8',
          },
        }),
    },
  },
});
