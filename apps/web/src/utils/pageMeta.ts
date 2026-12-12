import { baseUrl, siteName } from '@/constants/site';
import { resolveContentMediaUrl } from './contentMedia';

type PageMetaOptions = {
  /**
   * Required so that a route cannot forget it. Undefined or empty: no
   * description tags are emitted.
   */
  description: string | undefined;
  image?: string;
  openGraphTitle?: string;
  path: string;
  title: string;
  type?: 'article' | 'website';
};

type PageMeta =
  | { title: string }
  | { name: string; content: string }
  | { property: string; content: string };

export function createCanonicalLink(path: string) {
  return {
    rel: 'canonical',
    href: new URL(path, baseUrl).href,
  };
}

export function formatPageTitle(pageName: string) {
  return `${pageName} - ${siteName}`;
}

/** Returns no tags for a missing or empty description. */
export function createDescriptionMeta(description?: string): PageMeta[] {
  return description
    ? [
        { name: 'description', content: description },
        { property: 'og:description', content: description },
      ]
    : [];
}

export function createPageMeta({
  description,
  image = '/icon.png',
  title,
  openGraphTitle = title,
  path,
  type = 'website',
}: PageMetaOptions): PageMeta[] {
  const url = new URL(path, baseUrl).href;
  const imageUrl = new URL(
    resolveContentMediaUrl(image) || '/icon.png',
    baseUrl,
  ).href;

  return [
    { title },
    ...createDescriptionMeta(description),
    { property: 'og:title', content: openGraphTitle },
    { property: 'og:type', content: type },
    { property: 'og:url', content: url },
    { property: 'og:site_name', content: siteName },
    { property: 'og:locale', content: 'ja_JP' },
    { property: 'og:image', content: imageUrl },
  ];
}
