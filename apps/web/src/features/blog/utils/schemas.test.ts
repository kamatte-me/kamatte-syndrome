import * as v from 'valibot';
import { describe, expect, it } from 'vitest';
import { blogIndexInputSchema, blogPostSlugSchema } from './schemas';

describe('blogIndexInputSchema', () => {
  it('accepts a positive integer page', () => {
    expect(v.parse(blogIndexInputSchema, { page: 1 })).toEqual({ page: 1 });
    expect(v.parse(blogIndexInputSchema, { page: 12 })).toEqual({ page: 12 });
  });

  it('drops unknown keys', () => {
    expect(v.parse(blogIndexInputSchema, { page: 2, extra: 'x' })).toEqual({
      page: 2,
    });
  });

  it.each([
    ['a missing page', {}],
    ['a string page', { page: '2' }],
    ['zero', { page: 0 }],
    ['a negative page', { page: -1 }],
    ['a fractional page', { page: 1.5 }],
    ['NaN', { page: Number.NaN }],
    ['Infinity', { page: Number.POSITIVE_INFINITY }],
    ['null', null],
    ['undefined', undefined],
  ])('rejects %s', (_, input) => {
    expect(v.safeParse(blogIndexInputSchema, input).success).toBe(false);
  });
});

describe('blogPostSlugSchema', () => {
  it('accepts a slug', () => {
    expect(v.parse(blogPostSlugSchema, 'hello-world')).toBe('hello-world');
  });

  it.each([
    ['an empty string', ''],
    ['a number', 1],
    ['an object', { slug: 'hello-world' }],
    ['null', null],
    ['undefined', undefined],
  ])('rejects %s', (_, input) => {
    expect(v.safeParse(blogPostSlugSchema, input).success).toBe(false);
  });
});
