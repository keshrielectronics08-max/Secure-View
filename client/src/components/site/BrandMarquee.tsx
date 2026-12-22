const brands = [
  "CP PLUS",
  "GODREJ",
  "HIKVISION",
  "PRAMA",
  "DAHUA",
  "UNIWORLD",
  "FRONTECH",
  "CONSISTENT",
  "GEONIX",
  "SEAGATE",
  "WD PURPLE",
];

export function BrandMarquee() {
  const items = [...brands, ...brands];

  return (
    <section className="border-y border-navy/5 bg-white py-8" aria-label="Brands we work with">
      <div className="container-x">
        <p className="text-center text-[10px] font-bold uppercase tracking-[0.22em] text-slate-400">
          Brands we work with
        </p>
      </div>
      <div className="marquee relative mt-5 overflow-hidden">
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-white to-transparent" />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-white to-transparent" />
        <div className="animate-marquee flex w-max items-center">
          {items.map((brand, index) => (
            <span
              key={`${brand}-${index}`}
              className="mx-5 whitespace-nowrap text-sm font-extrabold uppercase tracking-[0.14em] text-navy-700/60 transition hover:text-navy sm:mx-7 sm:text-base"
            >
              {brand}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
