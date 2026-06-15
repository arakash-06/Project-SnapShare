import { useNavigate } from "react-router-dom";

function LandingPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-zinc-50 flex flex-col text-zinc-900 selection:bg-zinc-900 selection:text-white">
      {/* Header */}
      <header className="w-full max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="p-1.5 bg-zinc-900 text-white rounded-lg flex items-center justify-center">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </span>
          <span className="font-bold tracking-tight text-xl">SnapShare</span>
        </div>
        <button
          onClick={() => navigate("/dashboard")}
          className="text-sm font-semibold text-zinc-900 hover:text-zinc-600 transition-colors"
        >
          Admin Console
        </button>
      </header>

      {/* Hero Section */}
      <main className="flex-1 flex flex-col justify-center max-w-5xl mx-auto px-6 py-12 md:py-24 text-center">
        <span className="inline-flex self-center items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-zinc-100 text-zinc-800 border border-zinc-200 mb-6">
          📸 Next-Generation Event Sharing
        </span>
        
        <h1 className="font-serif text-5xl md:text-7xl font-semibold tracking-tight text-zinc-950 max-w-4xl mx-auto leading-tight md:leading-[1.1]">
          Beautiful event galleries, shared instantly.
        </h1>
        
        <p className="text-zinc-600 mt-6 text-lg md:text-xl max-w-2xl mx-auto font-normal">
          An elegant platform for hosts to curate event photos and for guests to find their memories in seconds using secure facial search.
        </p>

        <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center items-center">
          <button
            onClick={() => navigate("/dashboard")}
            className="w-full sm:w-auto bg-zinc-900 text-white font-semibold px-8 py-4 rounded-xl hover:bg-zinc-800 transition duration-200 shadow-md shadow-zinc-900/10 cursor-pointer"
          >
            Create Your Event
          </button>
          
          <button
            onClick={() => navigate("/events")}
            className="w-full sm:w-auto bg-white border border-zinc-200 text-zinc-900 font-semibold px-8 py-4 rounded-xl hover:bg-zinc-50 transition duration-200 cursor-pointer"
          >
            Explore Galleries
          </button>
        </div>

        {/* Feature Grid */}
        <div className="mt-20 md:mt-32 grid md:grid-cols-3 gap-8 text-left border-t border-zinc-200/80 pt-16">
          <div className="space-y-3">
            <div className="w-10 h-10 rounded-lg bg-zinc-100 flex items-center justify-center text-zinc-900 border border-zinc-200/50">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
              </svg>
            </div>
            <h3 className="font-semibold text-zinc-900 text-lg">Instant QR Entry</h3>
            <p className="text-zinc-600 text-sm leading-relaxed">
              Every event has a unique, high-resolution QR code. Guests simply scan to instantly visit their private photo retrieval page.
            </p>
          </div>

          <div className="space-y-3">
            <div className="w-10 h-10 rounded-lg bg-zinc-100 flex items-center justify-center text-zinc-900 border border-zinc-200/50">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <h3 className="font-semibold text-zinc-900 text-lg">Sleek Photo Curations</h3>
            <p className="text-zinc-600 text-sm leading-relaxed">
              Upload event photos in bulk. Display images in responsive, editorial grids that load rapidly on mobile and desktop.
            </p>
          </div>

          <div className="space-y-3">
            <div className="w-10 h-10 rounded-lg bg-zinc-100 flex items-center justify-center text-zinc-900 border border-zinc-200/50">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.57-.598-3.751h-.013A11.959 11.959 0 0112 2.714z" />
              </svg>
            </div>
            <h3 className="font-semibold text-zinc-900 text-lg">Secure Face Match</h3>
            <p className="text-zinc-600 text-sm leading-relaxed">
              Privacy-first facial indexing: guests upload a selfie to securely find matching photos. Embeddings are processed without storing personal data.
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-zinc-200/60 bg-white">
        <div className="max-w-7xl mx-auto px-6 py-8 flex flex-col sm:flex-row items-center justify-between text-xs text-zinc-500">
          <p>© 2026 SnapShare Technologies. All rights reserved.</p>
          <div className="flex gap-4 mt-4 sm:mt-0">
            <span className="hover:text-zinc-800 cursor-pointer">Privacy Policy</span>
            <span className="hover:text-zinc-800 cursor-pointer">Terms of Service</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default LandingPage;