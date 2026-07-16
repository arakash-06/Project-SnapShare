import { useState } from "react";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import { useTheme } from "../context/ThemeContext";

function DashboardLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { theme } = useTheme();
  const isDark = theme === "dark";

  return (
    <div className={`min-h-screen flex overflow-x-hidden transition-colors duration-500 ${isDark ? "bg-noir-950" : "shell-light"}`}>
      {/* Desktop sidebar — inset matches main content shell */}
      <div className="hidden md:block fixed left-4 top-4 bottom-4 w-60 z-40">
        <div className={`h-full rounded-2xl overflow-hidden premium-shadow border ${isDark ? "border-white/5 bg-noir-900/95" : "border-brand-200/80 bg-white"}`}>
          <Sidebar />
        </div>
      </div>

      {sidebarOpen && (
        <div className="fixed inset-0 z-50 md:hidden animate-backdrop-enter">
          <div className={`fixed inset-0 backdrop-blur-md ${isDark ? "bg-noir-950/80" : "bg-brand-900/20"}`} onClick={() => setSidebarOpen(false)} />
          <div className={`relative w-72 h-full animate-slide-in-left premium-shadow ${isDark ? "bg-noir-900" : "bg-white"}`}>
            <button
              onClick={() => setSidebarOpen(false)}
              type="button"
              className="absolute top-4 right-4 z-10 p-2 rounded-xl bg-accent-500 text-white font-bold cursor-pointer hover:scale-110 transition"
            >
              ✕
            </button>
            <Sidebar closeMobile={() => setSidebarOpen(false)} />
          </div>
        </div>
      )}

      {/* Main column — same top/bottom/right inset as sidebar */}
      <div className="flex flex-col flex-1 min-h-screen w-full md:ml-[17rem] md:pt-4 md:pr-4 md:pb-4">
        <div
          className={`flex flex-col flex-1 min-h-screen md:min-h-0 md:h-full rounded-none md:rounded-2xl overflow-hidden border-0 md:border premium-shadow ${
            isDark ? "md:border-white/5 bg-noir-950 md:bg-noir-900/40" : "md:border-brand-200/80 bg-transparent md:bg-white"
          }`}
        >
          <Navbar onMenuToggle={() => setSidebarOpen(true)} />
          <main
            className={`flex-1 overflow-y-auto transition-colors duration-500 ${
              isDark ? "admin-canvas-dark" : "admin-canvas-light"
            }`}
          >
            <div className={`p-4 md:p-6 lg:p-8 min-h-full ${isDark ? "text-white" : "text-brand-900"}`}>
              {children}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}

export default DashboardLayout;
