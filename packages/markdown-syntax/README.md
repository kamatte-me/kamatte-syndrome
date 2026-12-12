# @kamatte-syndrome/markdown-syntax

このサイトのMarkdownの構文拡張を1か所で定義します。

記事の描画と、本文を読む他の処理（descriptionの生成など）が同じ構文で解析するように、どちらもこのpackageを使います。

## 構文拡張

- [`@kamatte-syndrome/remark-gfm-subset`](../remark-gfm-subset/README.md)（Footnote、Strikethrough、Table）
- [`remark-cjk-friendly`](https://github.com/tats-u/markdown-cjk-friendly)（CJKの約物に接する強調）

## Usage

描画側では、remark pluginの一覧として使います。

```ts
import { markdownSyntaxPlugins } from '@kamatte-syndrome/markdown-syntax';

export default {
  remarkPlugins: [...markdownSyntaxPlugins, remarkBreaks],
};
```

構文木が必要な処理では、`parseMarkdown`でmdastを得ます。

```ts
import { parseMarkdown } from '@kamatte-syndrome/markdown-syntax';

const tree = parseMarkdown('これは**本文**です。');
```
