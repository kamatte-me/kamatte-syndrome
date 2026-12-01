import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import { cn } from '@/utils/classNames';

type ArticleLayoutProps = Omit<ComponentPropsWithoutRef<'article'>, 'title'> & {
  metadata: ReactNode;
  title: ReactNode;
};

export function ArticleLayout({
  children,
  className,
  metadata,
  title,
  ...props
}: ArticleLayoutProps) {
  return (
    <article
      {...props}
      className={cn('sm:border sm:border-cutout-hole sm:p-7 md:p-9', className)}
    >
      <header className="mb-8 border-b-4 border-cutout-hole pb-5">
        <h1 className="text-3xl leading-tight font-bold sm:text-4xl">
          {title}
        </h1>
        <div className="mt-3 text-sm text-cutout-muted">{metadata}</div>
      </header>

      {children}
    </article>
  );
}
