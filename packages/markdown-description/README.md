# @kamatte-syndrome/markdown-description

Markdownの構文木（mdast）から、meta descriptionやJSON-LDに使うプレーンテキストの説明文を作ります。

構文木からテキストを取り出すため、強調やリンクの記号は残りません。

## 出力のルール

- `maxLength`を指定すると先頭からその文字数まで。絵文字などは見た目の1文字を1文字と数える。超える場合は末尾を`…`にして`maxLength`に収める
- `maxLength`を省略するか、正の整数でない値を渡すと、省略せずに全文を返す
- ブロックと改行は半角スペース1つでつなぐ
- 見出し、引用、URLだけの段落はテキストとして含める
- 箇条書きの項目は`・`、番号付きリストの項目は表示どおりの番号（`1. `）を前に付ける
- リンクはリンクテキスト、画像はaltを使う。altがなければ`imageLabel`の文字列を使い、`imageLabel`を省略すると何も出さない
- コードブロック、HTMLタグ、表、脚注は含めない。`<br>`だけは改行として半角スペースにする

## Usage

Markdownの構文木（mdast）を渡します。構文解析はこのpackageの外で行います。

```ts
import { createMarkdownDescription } from '@kamatte-syndrome/markdown-description';
import { parseMarkdown } from '@kamatte-syndrome/markdown-syntax';

createMarkdownDescription(parseMarkdown('## 見出し\n\nこれは**本文**です。'));
// => '見出し これは本文です。'

createMarkdownDescription(parseMarkdown('これは**本文**です。'), {
  maxLength: 5,
});
// => 'これは本…'

createMarkdownDescription(parseMarkdown('![](/cat.jpg)\n\n本文'), {
  imageLabel: '（画像）',
});
// => '（画像） 本文'
```

## パーサー

このpackageは標準のmdastだけを扱い、パーサーには依存しません。mdastを返すパーサーであれば、どれで解析した構文木でも渡せます。
