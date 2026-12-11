import * as v from 'valibot';

export const blogIndexInputSchema = v.object({
  page: v.pipe(v.number(), v.integer(), v.minValue(1)),
});

export const blogPostSlugSchema = v.pipe(v.string(), v.nonEmpty());
