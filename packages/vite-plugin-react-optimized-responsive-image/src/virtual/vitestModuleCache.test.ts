import { describe, expect, it } from 'vitest';
import { resolveReactImageVirtualModule } from './reactImage.ts';
import { resolveReactImageCollectionVirtualModule } from './reactImageCollection.ts';
import { shouldBypassVitestModuleCache } from './vitestModuleCache.ts';

describe('shouldBypassVitestModuleCache', () => {
  it('bypasses resolved image and collection modules', () => {
    const image = resolveReactImageVirtualModule({
      lossless: false,
      sourcePath: '/project/src/image.png',
      src: './image.png',
      widths: [120, 240],
    });
    const collection = resolveReactImageCollectionVirtualModule({
      base: '/media',
      sourceDirectory: '/project/content/media',
      src: '/content/media',
      widths: [320],
    });

    for (const { id } of [image, collection]) {
      expect(
        shouldBypassVitestModuleCache({
          id,
          sourceCode: 'export default function ReactImage() {}',
        }),
      ).toBe(true);
    }
  });

  it('bypasses modules that import an image or a collection', () => {
    expect(
      shouldBypassVitestModuleCache({
        id: '/project/src/LineButton.tsx',
        sourceCode:
          "import LineButtonImage from 'virtual:react-optimized-responsive-image?src=../assets/line_button.png&widths=120;240';",
      }),
    ).toBe(true);
    expect(
      shouldBypassVitestModuleCache({
        id: '/project/src/BlogPostCard.tsx',
        sourceCode:
          "import ContentImage from 'virtual:react-optimized-responsive-image/collection?src=/content/media&base=/media&widths=72;144';",
      }),
    ).toBe(true);
  });

  it('keeps other modules cacheable', () => {
    expect(
      shouldBypassVitestModuleCache({
        id: '/project/src/app.tsx',
        sourceCode: "export const name = 'app';",
      }),
    ).toBe(false);
    expect(
      shouldBypassVitestModuleCache({
        id: '\0virtual:optimized-social-image/collection:resolved:hash',
        sourceCode:
          "import { manifest } from 'virtual:optimized-social-image/collection?src=/content/media&base=/media&width=1200';",
      }),
    ).toBe(false);
  });
});
