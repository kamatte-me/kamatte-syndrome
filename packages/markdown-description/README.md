# @kamatte-syndrome/markdown-description

Markdownの本文から、meta descriptionやJSON-LDに使うプレーンテキストの説明文を作ります。

Markdownを構文木（mdast）にしてからテキストを取り出すため、強調やリンクの記号は残りません。

## 出力のルール

- 先頭から最大文字数まで（既定は100文字）。絵文字などは見た目の1文字を1文字と数える。超える場合は末尾を`…`にして最大文字数に収める
- ブロックと改行は半角スペース1つでつなぐ
- 見出し、引用、URLだけの段落はテキストとして含める
- 箇条書きの項目は`・`、番号付きリストの項目は表示どおりの番号（`1. `）を前に付ける
- リンクはリンクテキスト、画像はaltを使う。altがなければ`（画像）`（`imageLabel`で変更可）
- コードブロック、HTMLタグ、表、脚注は含めない。`<br>`だけは改行として半角スペースにする

## Usage

```ts
import { createMarkdownDescription } from '@kamatte-syndrome/markdown-description';

createMarkdownDescription('## 見出し\n\nこれは**本文**です。');
// => '見出し これは本文です。'

createMarkdownDescription('これは**本文**です。', { maxLength: 5 });
// => 'これは本…'
```

## パーサー

構文解析は記事の描画（`apps/web/vite.config.ts`）と同じ構文拡張に揃えています。パーサーに依存するのは`parseMarkdown`だけで、それ以降は標準のmdastだけを扱います。描画側のパーサーを変える場合は、`parseMarkdown`を同じパーサーに置き換えてください。
