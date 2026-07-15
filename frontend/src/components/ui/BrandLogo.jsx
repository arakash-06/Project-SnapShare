function BrandLogo({ size = "md", light = false, onClick, studioName }) {
  const sizes = {
    sm: { icon: "w-3.5 h-3.5", box: "p-1", text: "text-base", sub: "text-[8px]" },
    md: { icon: "w-4 h-4", box: "p-1.5", text: "text-lg", sub: "text-[9px]" },
    lg: { icon: "w-5 h-5", box: "p-2", text: "text-xl", sub: "text-[10px]" },
  };

  const s = sizes[size];

  return (
    <div
      className={`flex items-center gap-2.5 ${onClick ? "cursor-pointer group" : ""}`}
      onClick={onClick}
      role={onClick ? "button" : undefined}
    >
      <div className={`${s.box} rounded-xl bg-gradient-to-br from-accent-500 to-accent-600 flex items-center justify-center shadow-lg shadow-accent-500/20 transition-transform duration-300 group-hover:scale-105 group-hover:rotate-3`}>
        <svg className={`${s.icon} text-white`} fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      </div>
      <div>
        <span className={`font-display font-semibold tracking-wide ${s.text} ${light ? "text-white" : "text-brand-900"}`}>
          SnapShare
        </span>
        <span className={`block ${s.sub} uppercase tracking-[0.2em] ${light ? "text-accent-400/70" : "text-accent-500/80"} font-sans font-medium truncate max-w-[140px]`}>
          {studioName || "Studio"}
        </span>
      </div>
    </div>
  );
}

export default BrandLogo;
