import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import { cn } from '@/utils/classNames';

type PageTitleProps = Omit<ComponentPropsWithoutRef<'section'>, 'children'> & {
  children: ReactNode;
};

export function PageTitle({ children, className, ...props }: PageTitleProps) {
  return (
    <section
      className={cn('mb-8 border-b-4 border-cutout-hole pb-8', className)}
      {...props}
    >
      <h1 className="text-center font-display text-5xl leading-none font-normal sm:text-6xl md:text-left">
        {children}
      </h1>
    </section>
  );
}
