function PhotoWatermark({ text = "SnapShare" }) {
  if (!text) return null;

  return (
    <>
      <div
        className="absolute inset-0 pointer-events-none overflow-hidden select-none"
        aria-hidden
      >
        <div
          className="absolute -inset-[50%] flex flex-wrap content-center justify-center gap-x-10 gap-y-14 opacity-[0.18]"
          style={{ transform: "rotate(-28deg)" }}
        >
          {Array.from({ length: 18 }).map((_, i) => (
            <span
              key={i}
              className="text-white text-[11px] md:text-xs font-semibold uppercase tracking-[0.25em] whitespace-nowrap drop-shadow-[0_1px_2px_rgba(0,0,0,0.5)]"
            >
              {text}
            </span>
          ))}
        </div>
      </div>
      <div className="absolute bottom-2 right-2 pointer-events-none select-none bg-black/40 backdrop-blur-[2px] px-2 py-1 rounded-md border border-white/10">
        <span className="text-[9px] md:text-[10px] text-white/95 font-semibold uppercase tracking-wider">
          {text}
        </span>
      </div>
    </>
  );
}

export default PhotoWatermark;
