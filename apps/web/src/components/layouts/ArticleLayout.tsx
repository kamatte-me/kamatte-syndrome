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
      className={cn('sm:border-cutout-hole sm:border sm:p-7 md:p-9', className)}
    >
      <header className="border-cutout-hole mb-8 border-b-4 pb-5">
        <h1 className="text-3xl leading-tight font-bold sm:text-4xl">
          {title}
        </h1>
        <div className="text-cutout-muted mt-3 text-sm">{metadata}</div>
      </header>

      {children}
    </article>
  );
}
