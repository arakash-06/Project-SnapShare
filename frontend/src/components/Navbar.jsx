import { useLocation } from "react-router-dom";
import Badge from "./ui/Badge";
import ThemeToggle from "./ui/ThemeToggle";
import { useTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";
import { useStudio } from "../context/StudioContext";
import { isPlatformAdmin } from "../services/authService";

function Navbar({ onMenuToggle }) {
  const location = useLocation();
  const { theme } = useTheme();
  const { user } = useAuth();
  const { studioName } = useStudio();
  const isDark = theme === "dark";
  const platformAdmin = isPlatformAdmin(user);
  const breadcrumbRoot = platformAdmin ? "Platform" : studioName || "Studio";

  const getPageTitle = () => {
    const path = location.pathname;
    if (path.startsWith("/dashboard")) return "Overview";
    if (path.includes("/folders")) return "Event Details";
    if (path.startsWith("/team")) return "Team";
    if (path.startsWith("/studios")) return "Studios";
    if (path.startsWith("/events")) return "Events";
    if (path.startsWith("/create-event")) return "New Event";
    if (path.startsWith("/upload-photos")) return "Upload";
    if (path.startsWith("/gallery")) return "Gallery";
    return "Console";
  };

  return (
    <header className={`shrink-0 z-30 h-14 md:h-16 flex items-center justify-between px-4 md:px-6 backdrop-blur-xl border-b transition-colors duration-500 ${isDark ? "bg-noir-900/80 border-white/5" : "bg-white/90 border-brand-200/60"}`}>
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuToggle}
          type="button"
          className={`md:hidden p-2 rounded-xl transition ${isDark ? "text-white/50 hover:text-accent-400 hover:bg-white/5" : "text-brand-500 hover:text-accent-600 hover:bg-brand-100"}`}
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
        <div className="flex items-center gap-2 text-sm">
          <span className={`hidden sm:inline ${isDark ? "text-white/30" : "text-brand-400"}`}>{breadcrumbRoot}</span>
          <svg className={`w-3 h-3 hidden sm:inline ${isDark ? "text-white/20" : "text-brand-300"}`} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
          </svg>
          <span className={`font-semibold ${isDark ? "text-white/90" : "text-brand-900"}`}>{getPageTitle()}</span>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <ThemeToggle className="md:hidden" />
        <Badge variant="neutral" className="bg-emerald-500/10 text-emerald-600 border-emerald-500/20 text-[10px] hidden sm:inline-flex">
          <span className="w-1.5 h-1.5 mr-1.5 rounded-full bg-emerald-500 animate-pulse" />
          Online
        </Badge>
      </div>
    </header>
  );
}

export default Navbar;
