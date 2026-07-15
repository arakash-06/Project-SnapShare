const tiles = [
  {
    span: "col-span-2 row-span-2",
    src: "https://images.unsplash.com/photo-1519741497674-611481863552?w=600&q=80",
    alt: "Wedding celebration",
    delay: 0,
  },
  {
    span: "col-span-1 row-span-1",
    src: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=400&q=80",
    alt: "Corporate event",
    delay: 100,
  },
  {
    span: "col-span-1 row-span-1",
    src: "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=400&q=80",
    alt: "Concert crowd",
    delay: 200,
  },
  {
    span: "col-span-1 row-span-2",
    src: "https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=400&q=80",
    alt: "Outdoor reception",
    delay: 300,
  },
  {
    span: "col-span-2 row-span-1",
    src: "https://images.unsplash.com/photo-1533174072545-7a4b6d7f03ef?w=600&q=80",
    alt: "Party lights",
    delay: 400,
  },
  {
    span: "col-span-1 row-span-1",
    src: "https://images.unsplash.com/photo-1522673607200-164d1b6ce486?w=400&q=80",
    alt: "Gala dinner",
    delay: 500,
  },
];

function PhotoMosaic() {
  return (
    <div className="relative w-full max-w-lg mx-auto">
      <div className="absolute -inset-6 bg-gradient-to-r from-champagne-500/25 via-transparent to-rose-gold/15 rounded-3xl blur-3xl animate-pulse-glow pointer-events-none" />

      <div className="relative grid grid-cols-3 grid-rows-3 gap-2.5 h-[440px] p-1 rounded-2xl overflow-hidden">
        {tiles.map((tile, i) => (
          <div
            key={i}
            className={`mosaic-tile ${tile.span} border border-white/10 photo-reveal relative group`}
            style={{ animationDelay: `${tile.delay}ms` }}
          >
            <img
              src={tile.src}
              alt={tile.alt}
              loading="lazy"
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-noir-950/70 via-noir-950/10 to-transparent opacity-60 group-hover:opacity-40 transition-opacity duration-500" />
            <div className="absolute bottom-2 left-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
              <span className="text-[9px] uppercase tracking-widest text-white/80 font-medium">{tile.alt}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="absolute -bottom-5 -right-5 glass-noir rounded-xl px-4 py-3 premium-shadow animate-float-slow border border-champagne-500/25 z-20">
        <div className="flex items-center gap-2">
          <div className="relative w-2 h-2">
            <div className="absolute inset-0 rounded-full bg-emerald-400 animate-ping opacity-75" />
            <div className="relative w-2 h-2 rounded-full bg-emerald-400" />
          </div>
          <span className="text-xs text-white/90 font-medium">Live Gallery</span>
        </div>
        <p className="text-[10px] text-champagne-400/80 mt-0.5 font-mono">847 photos · 12 matches</p>
      </div>

      <div className="absolute -top-3 -left-3 glass-noir rounded-lg px-3 py-2 border border-white/10 animate-float delay-300 z-20">
        <p className="text-[10px] text-white/50 uppercase tracking-wider">Face Match</p>
        <p className="text-xs text-champagne-400 font-semibold">98.7% accuracy</p>
      </div>
    </div>
  );
}

export default PhotoMosaic;
