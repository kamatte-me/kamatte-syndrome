import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { BlogListPost } from '@/features/blog/types';
import { renderRoute } from '@/testing/renderRoute';
import { Route } from './blog.index';

const posts: BlogListPost[] = [
  {
    featuredImage: '/media/example.png',
    publishedAt: new Date('2026-07-03T10:00:00+09:00'),
    slug: 'example-post',
    title: 'Example Post',
  },
];

function createLoaderData(currentPage: number) {
  return {
    posts,
    pageInfo: { currentPage, perPage: 5, totalItems: 11, totalPages: 3 },
  };
}

describe('/blog', () => {
  it('renders the posts of the first page and sets the page meta', async () => {
    const { router } = await renderRoute(Route, {
      path: '/blog',
      loaderData: createLoaderData(1),
    });

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Blog' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Example Post/ })).toHaveAttribute(
      'href',
      '/blog/example-post',
    );

    const match = router.state.matches.at(-1);

    expect(match?.meta).toContainEqual({
      title: 'Blog - かまって☆しんどろ〜む',
    });
    expect(match?.meta).toContainEqual({
      name: 'description',
      content: '局所的な人気があるらしい。',
    });
    expect(match?.links).toContainEqual({
      rel: 'canonical',
      href: 'https://kamatte.me/blog',
    });
  });

  it('adds the page number to the meta from the second page on', async () => {
    const { router } = await renderRoute(Route, {
      path: '/blog',
      initialLocation: '/blog?page=2',
      loaderData: createLoaderData(2),
    });

    const match = router.state.matches.at(-1);

    expect(match?.loaderDeps).toEqual({ page: 2 });
    expect(match?.meta).toContainEqual({
      title: 'Blog（2ページ） - かまって☆しんどろ〜む',
    });
    expect(match?.meta).toContainEqual({
      name: 'description',
      content: '局所的な人気があるらしい。（2ページ）',
    });
    expect(match?.links).toContainEqual({
      rel: 'canonical',
      href: 'https://kamatte.me/blog?page=2',
    });
  });

  it('redirects to the first page when the page search param is invalid', async () => {
    const { router } = await renderRoute(Route, {
      path: '/blog',
      initialLocation: '/blog?page=abc',
      loaderData: createLoaderData(1),
    });

    expect(router.state.location.href).toBe('/blog');
    expect(router.state.matches.at(-1)?.loaderDeps).toEqual({ page: 1 });
  });
});
