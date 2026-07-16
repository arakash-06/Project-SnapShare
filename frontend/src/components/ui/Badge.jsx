const variants = {
  success: "bg-emerald-50 text-emerald-700 border-emerald-200",
  neutral: "bg-brand-50 text-brand-600 border-brand-200",
  accent: "bg-champagne-500/10 text-champagne-600 border-champagne-500/25",
  primary: "bg-noir-800 text-white/80 border-white/10",
};

function Badge({ variant = "neutral", children, className = "" }) {
  return (
    <span
      className={`
        inline-flex items-center px-2.5 py-0.5 rounded-full
        text-xs font-semibold border
        ${variants[variant]} ${className}
      `}
    >
      {children}
    </span>
  );
}

export default Badge;
