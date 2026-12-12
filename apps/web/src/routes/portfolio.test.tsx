import { screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { PortfolioYearGroup } from '@/features/portfolio/types';
import { renderRoute } from '@/testing/renderRoute';

vi.mock('content-collections', () => ({
  allPortfolios: [],
}));

import { Route } from './portfolio';

const groups: PortfolioYearGroup[] = [
  {
    year: 2026,
    items: [
      {
        body: (<p>Work body</p>) as PortfolioYearGroup['items'][number]['body'],
        category: 'Website',
        image: undefined,
        link: undefined,
        name: 'Example Work',
        order: 1,
        slug: 'example-work',
        technologies: ['React'],
        year: 2026,
      },
    ],
  },
];

describe('/portfolio', () => {
  it('renders the portfolio groups and sets the page meta', async () => {
    const { router } = await renderRoute(Route, {
      path: '/portfolio',
      loaderData: groups,
    });

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Portfolio' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 2, name: '2026' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Example Work')).toBeInTheDocument();

    const match = router.state.matches.at(-1);

    expect(match?.meta).toContainEqual({
      title: 'Portfolio - かまって☆しんどろ〜む',
    });
    expect(match?.meta).toContainEqual({
      name: 'description',
      content: 'kamatteの戦歴に刮目せよ！！ ババァ〜〜〜ン',
    });
    expect(match?.links).toContainEqual({
      rel: 'canonical',
      href: 'https://kamatte.me/portfolio',
    });
  });
});
