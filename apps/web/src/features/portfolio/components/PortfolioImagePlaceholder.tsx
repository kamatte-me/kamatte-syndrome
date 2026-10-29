export function PortfolioImagePlaceholder() {
  return (
    <div className="bg-cutout-hole flex h-full w-full flex-col items-center justify-center gap-1 p-6 text-center">
      <span className="text-xs text-black">大人の事情で</span>
      <span className="font-display text-2xl leading-none font-normal whitespace-nowrap text-black sm:text-3xl">
        No Image
      </span>
    </div>
  );
}
