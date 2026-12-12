import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderRoute } from '@/testing/renderRoute';
import { Route } from './index';

describe('/', () => {
  it('renders the site name and links to the biography', async () => {
    const { router } = await renderRoute(Route, { path: '/' });

    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: 'かまって☆しんどろ〜む',
      }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'kamatte' })).toHaveAttribute(
      'href',
      '/biography',
    );
    expect(
      screen.getByRole('link', { name: 'plz kamatte me!!!' }),
    ).toHaveAttribute('href', '/biography');

    const match = router.state.matches.at(-1);

    expect(match?.meta).toEqual([
      { name: 'description', content: 'plz kamatte me!!!' },
      { property: 'og:description', content: 'plz kamatte me!!!' },
    ]);
    expect(match?.links).toContainEqual({
      rel: 'canonical',
      href: 'https://kamatte.me/',
    });
  });
});
