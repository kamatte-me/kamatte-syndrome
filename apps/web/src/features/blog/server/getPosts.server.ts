import { allPosts } from 'content-collections';
import { isUnpublishedContentPreview } from '@/utils/unpublishedContentPreview';

export function getPosts() {
  const posts = isUnpublishedContentPreview(
    import.meta.env.VITE_SHOW_UNPUBLISHED_CONTENT,
  )
    ? allPosts
    : allPosts.filter(
        (post) =>
          post.publishedAt !== undefined &&
          post.publishedAt.getTime() <= Date.now(),
      );

  return [...posts].sort((a, b) => {
    const aTime = a.publishedAt?.getTime() ?? Number.POSITIVE_INFINITY;
    const bTime = b.publishedAt?.getTime() ?? Number.POSITIVE_INFINITY;

    return bTime - aTime;
  });
}
