import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderRoute } from '@/testing/renderRoute';
import { Route } from './subscribe';

describe('/subscribe', () => {
  it('renders the page and sets the page meta', async () => {
    const { router } = await renderRoute(Route, { path: '/subscribe' });

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Subscribe' }),
    ).toBeInTheDocument();

    const match = router.state.matches.at(-1);

    expect(match?.meta).toContainEqual({
      title: 'Subscribe - かまって☆しんどろ〜む',
    });
    expect(match?.meta).toContainEqual({
      name: 'description',
      content: 'kamatteを信仰する',
    });
    expect(match?.links).toContainEqual({
      rel: 'canonical',
      href: 'https://kamatte.me/subscribe',
    });
  });
});
