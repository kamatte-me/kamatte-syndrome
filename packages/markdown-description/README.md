# @kamatte-syndrome/markdown-description

Markdownの本文から、meta descriptionやJSON-LDに使うプレーンテキストの説明文を作ります。

Markdownを構文木（mdast）にしてからテキストを取り出すため、強調やリンクの記号は残りません。

## 出力のルール

- `maxLength`を指定すると先頭からその文字数まで。絵文字などは見た目の1文字を1文字と数える。超える場合は末尾を`…`にして`maxLength`に収める
- `maxLength`を省略するか、正の整数でない値を渡すと、省略せずに全文を返す
- ブロックと改行は半角スペース1つでつなぐ
- 見出し、引用、URLだけの段落はテキストとして含める
- 箇条書きの項目は`・`、番号付きリストの項目は表示どおりの番号（`1. `）を前に付ける
- リンクはリンクテキスト、画像はaltを使う。altがなければ`imageLabel`の文字列を使い、`imageLabel`を省略すると何も出さない
- コードブロック、HTMLタグは含めない。構文拡張を渡した場合は表と脚注も含めない。`<br>`だけは改行として半角スペースにする

## Usage

```ts
import { createMarkdownDescription } from '@kamatte-syndrome/markdown-description';

createMarkdownDescription('## 見出し\n\nこれは**本文**です。');
// => '見出し これは本文です。'

createMarkdownDescription('これは**本文**です。', { maxLength: 5 });
// => 'これは本…'

createMarkdownDescription('![](/cat.jpg)\n\n本文', { imageLabel: '（画像）' });
// => '（画像） 本文'
```

## 構文拡張

既定ではCommonMarkとして解析します。GFMなどの構文拡張は、remark pluginを`remarkPlugins`で渡します。本文の描画に使っているものと同じ一覧を渡してください。

```ts
import { remarkGfmSubset } from '@kamatte-syndrome/remark-gfm-subset';

createMarkdownDescription('~~取消~~', { remarkPlugins: [remarkGfmSubset] });
// => '取消'
```

MDXの本文には[`remark-mdx`](https://mdxjs.com/packages/remark-mdx/)を渡します。`import`・`export`・`{式}`は含めず、JSXは中のテキストだけを使います。インラインの`<br />`は改行として半角スペースにします。

```ts
import remarkMdx from 'remark-mdx';

createMarkdownDescription("import A from './A'\n\n<Note>注意</Note>", {
  remarkPlugins: [remarkMdx],
});
// => '注意'
```

パーサーに依存するのは内部の`parseMarkdown`だけで、それ以降は標準のmdastだけを扱います。
