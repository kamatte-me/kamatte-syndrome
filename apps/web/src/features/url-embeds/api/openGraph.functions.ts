import { createServerFn } from '@tanstack/react-start';
import { respondWithOpenGraphMetadata } from '../server/openGraphResponse.server';
import { validateOpenGraphRequest } from '../utils/openGraph';

export const getOpenGraph = createServerFn({ method: 'GET' })
  .validator(validateOpenGraphRequest)
  .handler(async ({ data }) => respondWithOpenGraphMetadata(data.url));
