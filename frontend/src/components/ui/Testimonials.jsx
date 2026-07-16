const testimonials = [
  { quote: "Our wedding guests found their photos in seconds. Absolutely magical.", author: "Sarah & James", event: "Lake Como Wedding" },
  { quote: "Uploaded 2,000 corporate event photos. The face search was flawless.", author: "Marcus Chen", event: "Tech Summit 2025" },
  { quote: "The QR code system made our festival seamless. 10/10 would use again.", author: "Elena Rodriguez", event: "Sunset Music Fest" },
  { quote: "Elegant, fast, and our clients love the gallery experience.", author: "David Okonkwo", event: "Premier Photography Co." },
  { quote: "Privacy-first face match gave our guests confidence. Brilliant platform.", author: "Priya Sharma", event: "Diwali Gala Night" },
];

function Testimonials() {
  const doubled = [...testimonials, ...testimonials];

  return (
    <section className="py-20 border-t border-brand-200/60 overflow-hidden bg-canvas">
      <div className="text-center mb-12 px-6">
        <p className="text-[10px] uppercase tracking-[0.25em] text-accent-500/80 mb-3">Testimonials</p>
        <h2 className="font-display text-3xl md:text-4xl font-light text-brand-900">Loved by hosts worldwide</h2>
      </div>

      <div className="relative">
        <div className="absolute left-0 top-0 bottom-0 w-24 bg-gradient-to-r from-canvas to-transparent z-10 pointer-events-none" />
        <div className="absolute right-0 top-0 bottom-0 w-24 bg-gradient-to-l from-canvas to-transparent z-10 pointer-events-none" />

        <div className="flex animate-testimonial-scroll w-max gap-6 px-6">
          {doubled.map((t, i) => (
            <div
              key={i}
              className="w-80 shrink-0 gradient-border rounded-2xl p-6 bg-white card-premium shadow-sm"
            >
              <p className="font-display text-lg text-brand-700 italic leading-relaxed">"{t.quote}"</p>
              <div className="mt-5 pt-4 border-t border-brand-200/80">
                <p className="text-sm font-semibold text-accent-600">{t.author}</p>
                <p className="text-[10px] text-brand-400 uppercase tracking-wider mt-0.5">{t.event}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Testimonials;
