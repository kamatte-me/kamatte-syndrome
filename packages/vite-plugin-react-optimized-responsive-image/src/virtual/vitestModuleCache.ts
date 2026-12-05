import {
  reactImageVirtualModuleId,
  resolvedReactImageVirtualModuleIdPrefix,
} from './reactImage.ts';
import {
  reactImageCollectionVirtualModuleId,
  resolvedReactImageCollectionVirtualModuleIdPrefix,
} from './reactImageCollection.ts';

export function shouldBypassVitestModuleCache({
  id,
  sourceCode,
}: Readonly<{ id: string; sourceCode: string }>) {
  return (
    id.startsWith(resolvedReactImageVirtualModuleIdPrefix) ||
    id.startsWith(resolvedReactImageCollectionVirtualModuleIdPrefix) ||
    sourceCode.includes(`${reactImageVirtualModuleId}?`) ||
    sourceCode.includes(`${reactImageCollectionVirtualModuleId}?`)
  );
}
