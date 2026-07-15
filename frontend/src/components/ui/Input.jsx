import { useTheme } from "../../context/ThemeContext";

function Input({ label, required, className = "", ...props }) {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const inputClasses = isDark
    ? "w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-champagne-500/30 focus:border-champagne-500/50 transition-all duration-300"
    : "w-full bg-white border border-brand-200 rounded-xl px-4 py-3 text-sm text-brand-900 placeholder:text-brand-400 focus:outline-none focus:ring-2 focus:ring-champagne-500/30 focus:border-champagne-500 transition-all duration-300";

  return (
    <div className="space-y-2">
      {label && (
        <label className={`text-sm font-semibold ${isDark ? "text-white/70" : "text-brand-700"}`}>
          {label}
          {required && <span className="text-red-500 ml-0.5">*</span>}
        </label>
      )}
      <input className={`${inputClasses} ${className}`} {...props} />
    </div>
  );
}

function Textarea({ label, required, className = "", rows = 4, ...props }) {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const inputClasses = isDark
    ? "w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-champagne-500/30 focus:border-champagne-500/50 transition-all duration-300 resize-none"
    : "w-full bg-white border border-brand-200 rounded-xl px-4 py-3 text-sm text-brand-900 placeholder:text-brand-400 focus:outline-none focus:ring-2 focus:ring-champagne-500/30 focus:border-champagne-500 transition-all duration-300 resize-none";

  return (
    <div className="space-y-2">
      {label && (
        <label className={`text-sm font-semibold ${isDark ? "text-white/70" : "text-brand-700"}`}>
          {label}
          {required && <span className="text-red-500 ml-0.5">*</span>}
        </label>
      )}
      <textarea rows={rows} className={`${inputClasses} ${className}`} {...props} />
    </div>
  );
}

Input.Textarea = Textarea;

export default Input;
