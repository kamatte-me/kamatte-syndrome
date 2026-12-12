import { screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { renderRoute } from '@/testing/renderRoute';

vi.mock('content-collections', () => ({
  privacyPolicy: {},
}));

import { Route } from './privacy';

describe('/privacy', () => {
  it('renders the document with its revision date and sets the page meta', async () => {
    const { router } = await renderRoute(Route, {
      path: '/privacy',
      loaderData: {
        body: (<p>本文</p>) as (typeof Route)['types']['loaderData']['body'],
        revisedAt: new Date('2026-02-01T00:00:00+09:00'),
      },
    });

    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: 'プライバシーポリシー',
      }),
    ).toBeInTheDocument();
    expect(screen.getByText('最終改定日: 2026/2/1')).toBeInTheDocument();
    expect(screen.getByText('本文')).toBeInTheDocument();

    const match = router.state.matches.at(-1);

    expect(match?.meta).toContainEqual({
      title: 'プライバシーポリシー - かまって☆しんどろ〜む',
    });
    expect(match?.meta).toContainEqual({
      name: 'description',
      content: 'かまって☆しんどろ〜むのプライバシーポリシー',
    });
    expect(match?.links).toContainEqual({
      rel: 'canonical',
      href: 'https://kamatte.me/privacy',
    });
  });
});
