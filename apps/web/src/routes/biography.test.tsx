import { screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { renderRoute } from '@/testing/renderRoute';

vi.mock('content-collections', () => ({
  biography: {},
  skills: {},
}));

import { Route } from './biography';

describe('/biography', () => {
  it('renders the page with the loader data and sets the page meta', async () => {
    const { router } = await renderRoute(Route, {
      path: '/biography',
      loaderData: {
        history: [],
        revisedAt: new Date('2026-02-01T00:00:00.000Z'),
        skills: [],
      },
    });

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Biography' }),
    ).toBeInTheDocument();

    const match = router.state.matches.at(-1);

    expect(match?.meta).toContainEqual({
      title: 'Biography - かまって☆しんどろ〜む',
    });
    expect(match?.links).toContainEqual({
      rel: 'canonical',
      href: 'https://kamatte.me/biography',
    });
  });
});
