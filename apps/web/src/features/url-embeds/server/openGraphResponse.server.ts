import {
  setResponseHeader,
  setResponseStatus,
} from '@tanstack/react-start/server';
import { fetchOpenGraphMetadata } from './openGraph.server';

export async function respondWithOpenGraphMetadata(url: string) {
  try {
    const metadata = await fetchOpenGraphMetadata(url);

    setResponseHeader(
      'Cache-Control',
      'public, max-age=0, s-maxage=2592000, stale-while-revalidate=31536000',
    );

    return metadata;
  } catch {
    setResponseStatus(500);

    throw new Error('Unable to fetch Open Graph metadata.');
  }
}
