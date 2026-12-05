const noindexDirective = 'noindex';

export function createNoindexRobotsMeta(noindex: boolean) {
  return noindex ? [{ name: 'robots', content: noindexDirective }] : [];
}

export function createNoindexVercelRoutes(noindex: boolean) {
  return noindex
    ? [
        {
          src: '/(.*)',
          headers: { 'X-Robots-Tag': noindexDirective },
          continue: true,
        },
      ]
    : [];
}
