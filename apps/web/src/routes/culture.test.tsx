import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { CultureListItem } from '@/features/culture/types';
import { renderRoute } from '@/testing/renderRoute';

vi.mock('content-collections', () => ({
  allCultures: [],
}));

import { Route } from './culture';

const items: CultureListItem[] = [
  {
    body: (<p>Culture body</p>) as CultureListItem['body'],
    name: 'Culture Item',
    order: 1,
    slug: 'culture-item',
    youtubeVideoId: 'youtube-id',
  },
];

describe('/culture', () => {
  it('renders the culture cards and sets the page meta', async () => {
    const { router } = await renderRoute(Route, {
      path: '/culture',
      loaderData: items,
    });

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Culture' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Culture Item' }),
    ).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    const match = router.state.matches.at(-1);

    expect(match?.meta).toContainEqual({
      title: 'Culture - かまって☆しんどろ〜む',
    });
    expect(match?.meta).toContainEqual({
      name: 'description',
      content: 'kamatteを構成するもの',
    });
    expect(match?.links).toContainEqual({
      rel: 'canonical',
      href: 'https://kamatte.me/culture',
    });
  });

  it('opens the modal of the selected culture item', async () => {
    await renderRoute(Route, { path: '/culture', loaderData: items });

    fireEvent.click(
      await screen.findByRole('button', { name: 'Culture Item' }),
    );

    expect(await screen.findByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText('Culture body')).toBeInTheDocument();
  });
});
