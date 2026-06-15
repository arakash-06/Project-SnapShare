import { useLocation } from "react-router-dom";

function Navbar({ onMenuToggle }) {
  const location = useLocation();

  const getPageTitle = () => {
    const path = location.pathname;
    if (path.startsWith("/dashboard")) return "Dashboard Overview";
    if (path.startsWith("/events")) return "Manage Events";
    if (path.startsWith("/create-event")) return "New Event Registration";
    if (path.startsWith("/upload-photos")) return "Media Import Portal";
    if (path.startsWith("/gallery")) return "Event Photo Gallery";
    return "Admin Console";
  };

  return (
    <header className="sticky top-0 z-30 h-16 bg-white border-b border-zinc-200 flex items-center justify-between px-6">
      <div className="flex items-center gap-3">
        {/* Mobile menu toggle */}
        <button
          onClick={onMenuToggle}
          type="button"
          className="md:hidden p-2 -ml-2 text-zinc-500 hover:text-zinc-900 rounded-lg hover:bg-zinc-100 transition-colors"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>

        {/* Page Title / Breadcrumbs */}
        <div className="flex items-center gap-2 text-sm text-zinc-500">
          <span className="font-medium text-zinc-400">Host Console</span>
          <svg className="w-3.5 h-3.5 text-zinc-300" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
          </svg>
          <span className="font-semibold text-zinc-900">{getPageTitle()}</span>
        </div>
      </div>

      <div className="flex items-center gap-4">
        {/* Active Node Badge */}
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-zinc-50 text-zinc-800 border border-zinc-200 shadow-2xs">
          <span className="w-1.5 h-1.5 mr-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
          Services Online
        </span>
      </div>
    </header>
  );
}

export default Navbar;