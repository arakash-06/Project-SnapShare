import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import BrandLogo from "../components/ui/BrandLogo";
import Button from "../components/ui/Button";
import AnimatedSection from "../components/ui/AnimatedSection";
import PhotoMosaic from "../components/ui/PhotoMosaic";
import Marquee from "../components/ui/Marquee";
import Spotlight from "../components/ui/Spotlight";
import Testimonials from "../components/ui/Testimonials";

function LandingPage() {
  const navigate = useNavigate();
  const [activeSlide, setActiveSlide] = useState(0);
  const carouselImages = [
    "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=1920&q=80",
    "https://images.unsplash.com/photo-1447752875215-b2761acb3c5d?auto=format&fit=crop&w=1920&q=80",
    "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1920&q=80"
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % carouselImages.length);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  const marqueeItems = ["Weddings", "Corporate Events", "Birthdays", "Galas", "Concerts", "Reunions", "Festivals", "Private Parties"];

  const bentoFeatures = [
    {
      size: "md:col-span-2 md:row-span-2",
      title: "Instant QR Entry",
      desc: "Unique high-resolution QR codes let guests access their private photo portal in one scan.",
      num: "01",
      gradient: "from-accent-50 to-white",
    },
    {
      size: "md:col-span-1",
      title: "Face Match AI",
      desc: "Privacy-first facial search finds every photo you're in.",
      num: "02",
      gradient: "from-rose-gold/10 to-white",
    },
    {
      size: "md:col-span-1",
      title: "Bulk Upload",
      desc: "Import hundreds of photos in seconds.",
      num: "03",
      gradient: "from-emerald-50 to-white",
    },
    {
      size: "md:col-span-2",
      title: "Editorial Galleries",
      desc: "Responsive, magazine-quality photo grids that look stunning on every device.",
      num: "04",
      gradient: "from-brand-100 to-white",
    },
  ];

  const steps = [
    { step: "01", title: "Create Event", desc: "Register your event and get a unique QR code instantly." },
    { step: "02", title: "Upload Photos", desc: "Bulk import your event photography with drag-and-drop." },
    { step: "03", title: "Share QR Code", desc: "Guests scan and find their photos via secure face search." },
  ];

  return (
    <div className="min-h-screen bg-canvas text-brand-900 overflow-x-hidden selection:bg-accent-100 selection:text-brand-900">
      {/* Nav */}
      <nav className="fixed top-0 inset-x-0 z-50 glass-nav">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <BrandLogo size="md" />
          <div className="flex items-center gap-6">
            <button onClick={() => navigate("/events")} className="hidden sm:block text-xs text-brand-500 hover:text-accent-600 transition duration-300 uppercase tracking-widest">
              Galleries
            </button>
            <Button variant="accent" size="sm" shine onClick={() => navigate("/dashboard")}>
              Host Console
            </Button>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <Spotlight className="hero-premium min-h-[75vh] flex items-stretch pt-16">
        <div className="w-full relative overflow-hidden bg-white border-b border-brand-200 h-[65vh] md:h-[75vh]">
          {carouselImages.map((src, index) => (
            <img 
              key={src}
              src={src} 
              alt={`Nature Landscape Showcase ${index + 1}`}
              className={`absolute inset-0 w-full h-full object-cover select-none transition-opacity duration-1000 ease-in-out ${
                index === activeSlide ? "opacity-100" : "opacity-0"
              }`}
            />
          ))}
          <div className="absolute inset-0 bg-gradient-to-t from-brand-950/20 via-transparent to-brand-950/10 pointer-events-none" />
        </div>
      </Spotlight>

      <Marquee items={marqueeItems} />

      {/* Bento Features */}
      <section className="py-24 md:py-32 relative bg-white">
        <div className="max-w-6xl mx-auto px-6">
          <AnimatedSection className="text-center mb-16">
            <p className="text-xs uppercase tracking-[0.25em] text-accent-500/80 mb-4">Capabilities</p>
            <h2 className="font-display text-4xl md:text-5xl font-light text-brand-900">
              Built for <span className="italic text-gradient-champagne">memorable</span> events
            </h2>
            <div className="divider-ornament mt-8 max-w-xs mx-auto">
              <span className="text-accent-400/60 text-lg">✦</span>
            </div>
          </AnimatedSection>

          <div className="grid md:grid-cols-3 gap-4 auto-rows-fr">
            {bentoFeatures.map((f, i) => (
              <AnimatedSection key={f.num} delay={i * 100} className={f.size}>
                <div className={`gradient-border rounded-2xl p-6 md:p-8 h-full card-premium group bg-gradient-to-br ${f.gradient} shadow-sm`}>
                  <span className="font-display text-5xl text-accent-200 group-hover:text-accent-300 transition-colors duration-500">{f.num}</span>
                  <h3 className="font-display text-2xl text-brand-900 mt-4 group-hover:text-accent-600 transition-colors">{f.title}</h3>
                  <p className="text-brand-500 text-sm mt-2 leading-relaxed">{f.desc}</p>
                  <div className="mt-6 h-px w-0 group-hover:w-full bg-gradient-to-r from-accent-400/50 to-transparent transition-all duration-700" />
                </div>
              </AnimatedSection>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-24 border-t border-brand-200/60 bg-canvas">
        <div className="max-w-4xl mx-auto px-6">
          <AnimatedSection className="text-center mb-16">
            <p className="text-xs uppercase tracking-[0.25em] text-accent-500/80 mb-4">Process</p>
            <h2 className="font-display text-4xl font-light text-brand-900">Three steps to magic</h2>
          </AnimatedSection>

          <div className="space-y-0 relative">
            <div className="absolute left-8 top-0 bottom-0 w-px bg-gradient-to-b from-accent-400/50 via-accent-200/40 to-transparent hidden md:block" />
            {steps.map((s, i) => (
              <AnimatedSection key={s.step} delay={i * 150}>
                <div className="flex gap-6 md:gap-10 items-start py-8 group">
                  <div className="w-16 h-16 rounded-2xl bg-white border border-brand-200 flex items-center justify-center shrink-0 group-hover:border-accent-300 transition-all duration-500 group-hover:scale-105 shadow-sm">
                    <span className="font-display text-2xl text-accent-600">{s.step}</span>
                  </div>
                  <div className="pt-2">
                    <h3 className="font-display text-2xl text-brand-900 group-hover:text-accent-600 transition-colors">{s.title}</h3>
                    <p className="text-brand-500 mt-2 text-sm leading-relaxed max-w-md">{s.desc}</p>
                  </div>
                </div>
              </AnimatedSection>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 relative overflow-hidden bg-white">
        <div className="absolute inset-0 bg-gradient-to-r from-accent-50/80 via-transparent to-rose-gold/10" />
        <AnimatedSection animation="reveal-scale" className="max-w-2xl mx-auto px-6 text-center relative">
          <h2 className="font-display text-5xl md:text-6xl font-light leading-tight text-brand-900">
            Your next event<br />
            <span className="italic text-gradient-champagne">deserves this.</span>
          </h2>
          <p className="text-brand-500 mt-6 text-sm">Free to start. No credit card. Gallery live in minutes.</p>
          <Button variant="accent" size="lg" shine className="mt-10" onClick={() => navigate("/create-event")}>
            Create Your First Event
          </Button>
        </AnimatedSection>
      </section>

      <footer className="border-t border-brand-200/60 py-10 bg-canvas">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <BrandLogo size="sm" />
          <p className="text-[10px] text-brand-400 uppercase tracking-widest">© 2026 SnapShare Studio</p>
        </div>
      </footer>
    </div>
  );
}

export default LandingPage;
