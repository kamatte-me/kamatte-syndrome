import { describe, expect, it } from 'vitest';
import { isUnpublishedContentPreview } from './unpublishedContentPreview';

describe('isUnpublishedContentPreview', () => {
  it('is enabled only when unpublished content is explicitly shown', () => {
    expect(isUnpublishedContentPreview('1')).toBe(true);
    expect(isUnpublishedContentPreview('0')).toBe(false);
    expect(isUnpublishedContentPreview('true')).toBe(false);
    expect(isUnpublishedContentPreview('')).toBe(false);
    expect(isUnpublishedContentPreview(undefined)).toBe(false);
  });
});
