function Marquee({ items, speed = "30s" }) {
  const doubled = [...items, ...items];

  return (
    <div className="overflow-hidden border-y border-brand-200/60 py-4 bg-white">
      <div
        className="marquee-track animate-marquee"
        style={{ animationDuration: speed }}
      >
        {doubled.map((item, i) => (
          <span
            key={i}
            className="inline-flex items-center gap-3 mx-8 text-sm text-brand-400 font-display tracking-widest uppercase whitespace-nowrap"
          >
            <span className="w-1 h-1 rounded-full bg-accent-400/60" />
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}

export default Marquee;
