import { SubscribeSection } from './SubscribeSection';

export function DonationSection() {
  return (
    <SubscribeSection heading="お布施">
      <p className="text-cutout-readable text-base">
        え、ぼくを信仰してる？
        <br />
        特に何の関係もないのですが、
        <a
          href="https://www.amazon.jp/hz/wishlist/ls/1ILW0SXR5ZNR6?ref_=wl_share"
          target="_blank"
          rel="noreferrer"
          className="text-cutout-hole decoration-cutout-hole hover:text-cutout-hole underline underline-offset-4"
        >
          これ
        </a>
        はAmazonのほしい物リストです。
        <br />
        そして余談ですが、誕生日は7月10日です。
      </p>
    </SubscribeSection>
  );
}
