import { useTheme } from "../../context/ThemeContext";

function ThemeToggle({ className = "" }) {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";

  return (
    <button
      onClick={toggleTheme}
      type="button"
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      className={`
        relative w-14 h-7 rounded-full transition-all duration-500 cursor-pointer
        ${isDark ? "bg-noir-700 border border-white/10" : "bg-brand-200 border border-brand-300"}
        ${className}
      `}
    >
      <span
        className={`
          absolute top-0.5 w-6 h-6 rounded-full flex items-center justify-center
          transition-all duration-500 ease-out shadow-md
          ${isDark ? "left-7 bg-accent-500 text-white" : "left-0.5 bg-white text-accent-500 shadow-sm"}
        `}
      >
        {isDark ? (
          <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 3a1 1 0 011 1v1a1 1 0 11-2 0V4a1 1 0 011-1zm0 15a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zm8-8a1 1 0 01-1 1h-1a1 1 0 110-2h1a1 1 0 011 1zM5 12a1 1 0 01-1 1H3a1 1 0 110-2h1a1 1 0 011 1zm12.95 6.364a1 1 0 01-1.414 0l-.707-.707a1 1 0 011.414-1.414l.707.707a1 1 0 010 1.414zm-11.314-11.314a1 1 0 010-1.414l.707-.707a1 1 0 011.414 1.414l-.707.707a1 1 0 01-1.414 0zm11.314-2.95a1 1 0 011.414 0l.707.707a1 1 0 01-1.414 1.414l-.707-.707a1 1 0 010-1.414zM6.05 7.05a1 1 0 010-1.414l.707-.707A1 1 0 118.17 6.343l-.707.707a1 1 0 01-1.414 0zM12 8a4 4 0 100 8 4 4 0 000-8z" />
          </svg>
        ) : (
          <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24">
            <path d="M11.38 2.018a7.5 7.5 0 108.664 10.966A7.5 7.5 0 0111.38 2.018z" />
          </svg>
        )}
      </span>
    </button>
  );
}

export default ThemeToggle;
