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
      className={cn('border-cutout-hole border p-4 sm:p-6', className)}
    >
      <h2 className="border-cutout-hole text-cutout-hole mb-6 border-b pb-3 text-2xl leading-tight font-bold sm:text-3xl">
        {heading}
      </h2>

      {children}
    </section>
  );
}
