import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderRoute } from '@/testing/renderRoute';
import { Route } from './blog.$slug';

type LoaderData = (typeof Route)['types']['loaderData'];

const post: LoaderData = {
  description: 'Example description',
  featuredImage: '/media/example.png',
  mdx: (<p>Post body</p>) as LoaderData['mdx'],
  nextPost: { slug: 'next-post', title: 'Next Post' },
  previousPost: { slug: 'previous-post', title: 'Previous Post' },
  publishedAt: new Date('2026-07-03T10:00:00+09:00'),
  revisedAt: undefined,
  slug: 'example-post',
  title: 'Example Post',
};

describe('/blog/$slug', () => {
  it('renders the post with its adjacent posts and sets the article meta', async () => {
    const { router } = await renderRoute(Route, {
      path: '/blog/$slug',
      initialLocation: '/blog/example-post',
      loaderData: post,
    });

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Example Post' }),
    ).toBeInTheDocument();
    expect(screen.getByText('2026/7/3')).toBeInTheDocument();
    expect(screen.getByText('Post body')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Next Post/ })).toHaveAttribute(
      'href',
      '/blog/next-post',
    );
    expect(screen.getByRole('link', { name: /Previous Post/ })).toHaveAttribute(
      'href',
      '/blog/previous-post',
    );

    const match = router.state.matches.at(-1);

    expect(match?.params).toEqual({ slug: 'example-post' });
    expect(match?.meta).toContainEqual({
      title: 'Example Post - かまって☆しんどろ〜む',
    });
    expect(match?.meta).toContainEqual({
      name: 'description',
      content: 'Example description',
    });
    expect(match?.meta).toContainEqual({
      property: 'og:type',
      content: 'article',
    });
    expect(match?.links).toContainEqual({
      rel: 'canonical',
      href: 'https://kamatte.me/blog/example-post',
    });
    expect(match?.headScripts).toHaveLength(2);
  });

  it('emits no description for a post without one', async () => {
    const { router } = await renderRoute(Route, {
      path: '/blog/$slug',
      initialLocation: '/blog/example-post',
      loaderData: { ...post, description: '' },
    });

    const meta = router.state.matches.at(-1)?.meta ?? [];

    expect(
      meta.some(
        (item) =>
          item !== undefined &&
          (('name' in item && item.name === 'description') ||
            ('property' in item && item.property === 'og:description')),
      ),
    ).toBe(false);
  });
});
