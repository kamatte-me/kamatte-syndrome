import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import { cn } from '@/utils/classNames';

export type SubscribeSectionProps = ComponentPropsWithoutRef<'section'> & {
  heading: ReactNode;
};

export function SubscribeSection({
  children,
  className,
  heading,
  ...props
}: SubscribeSectionProps) {
  return (
    <section
      {...props}
      className={cn('border border-cutout-hole p-4 sm:p-6', className)}
    >
      <h2 className="mb-6 border-b border-cutout-hole pb-3 text-2xl leading-tight font-bold text-cutout-hole sm:text-3xl">
        {heading}
      </h2>

      {children}
    </section>
  );
}
