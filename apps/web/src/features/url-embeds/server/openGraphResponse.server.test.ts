import { afterEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  fetchOpenGraphMetadata: vi.fn(),
  setResponseHeader: vi.fn(),
  setResponseStatus: vi.fn(),
}));

vi.mock('@tanstack/react-start/server', () => ({
  setResponseHeader: mocks.setResponseHeader,
  setResponseStatus: mocks.setResponseStatus,
}));

vi.mock('./openGraph.server', () => ({
  fetchOpenGraphMetadata: mocks.fetchOpenGraphMetadata,
}));

import { respondWithOpenGraphMetadata } from './openGraphResponse.server';

afterEach(() => {
  vi.clearAllMocks();
});

describe('respondWithOpenGraphMetadata', () => {
  it('sets the public CDN cache policy after fetching metadata', async () => {
    mocks.fetchOpenGraphMetadata.mockResolvedValue({ title: 'Preview' });

    await expect(
      respondWithOpenGraphMetadata('https://example.com/article'),
    ).resolves.toEqual({ title: 'Preview' });

    expect(mocks.setResponseHeader).toHaveBeenCalledWith(
      'Cache-Control',
      'public, max-age=0, s-maxage=2592000, stale-while-revalidate=31536000',
    );
    expect(mocks.fetchOpenGraphMetadata).toHaveBeenCalledWith(
      'https://example.com/article',
    );
  });

  it('sets a 500 status when metadata fetching fails', async () => {
    mocks.fetchOpenGraphMetadata.mockRejectedValue(new Error('Upstream error'));

    await expect(
      respondWithOpenGraphMetadata('https://example.com/article'),
    ).rejects.toThrow('Unable to fetch Open Graph metadata.');

    expect(mocks.setResponseStatus).toHaveBeenCalledWith(500);
    expect(mocks.setResponseHeader).not.toHaveBeenCalled();
  });
});
