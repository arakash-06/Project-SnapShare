const variants = {
  primary: "bg-brand-900 hover:bg-brand-700 text-white border border-brand-800 hover:border-accent-500/30 hover:shadow-lg hover:shadow-accent-500/10 hover:-translate-y-0.5 active:scale-[0.98]",
  accent: "bg-gradient-to-r from-accent-500 to-accent-600 hover:from-accent-400 hover:to-accent-500 text-white font-bold shadow-lg shadow-accent-500/20 hover:shadow-accent-500/35 hover:-translate-y-1 active:scale-[0.98]",
  secondary: "bg-white border border-brand-200 hover:bg-brand-50 text-brand-700 hover:border-accent-400/40 hover:-translate-y-0.5 active:scale-[0.98] shadow-sm",
  ghost: "bg-transparent hover:bg-brand-100 text-brand-600 border border-transparent hover:text-brand-900",
  danger: "bg-red-600/90 hover:bg-red-600 text-white hover:-translate-y-0.5 active:scale-[0.98]",
  light: "bg-white border border-brand-200 hover:bg-brand-50 text-brand-900 hover:border-accent-400/40 hover:-translate-y-0.5 active:scale-[0.98] shadow-sm",
};

const darkVariants = {
  primary: "bg-noir-800 hover:bg-noir-700 text-white border border-white/10 hover:border-accent-500/30 hover:shadow-lg hover:shadow-accent-500/10 hover:-translate-y-0.5 active:scale-[0.98]",
  accent: "bg-gradient-to-r from-accent-500 to-accent-600 hover:from-accent-400 hover:to-accent-500 text-white font-bold shadow-lg shadow-accent-500/25 hover:shadow-accent-500/40 hover:-translate-y-1 active:scale-[0.98]",
  secondary: "bg-white/5 border border-white/15 hover:bg-white/10 text-white hover:border-accent-500/30 backdrop-blur-sm hover:-translate-y-0.5 active:scale-[0.98]",
  ghost: "bg-transparent hover:bg-white/5 text-white/70 border border-transparent hover:text-white",
  danger: "bg-red-600/90 hover:bg-red-600 text-white hover:-translate-y-0.5 active:scale-[0.98]",
  light: "bg-white border border-brand-200 hover:bg-brand-50 text-brand-900 hover:border-accent-400/40 hover:-translate-y-0.5 active:scale-[0.98] shadow-sm",
};

const sizes = {
  sm: "px-3 py-1.5 text-xs rounded-lg",
  md: "px-5 py-2.5 text-sm rounded-xl",
  lg: "px-8 py-4 text-sm rounded-2xl tracking-wide",
};

function Button({
  variant = "primary",
  size = "md",
  className = "",
  disabled,
  shine = false,
  dark = false,
  children,
  ...props
}) {
  const isShine = shine || variant === "accent";
  const palette = dark ? darkVariants : variants;

  return (
    <button
      disabled={disabled}
      className={`
        inline-flex items-center justify-center font-semibold
        transition-all duration-300 ease-out cursor-pointer
        focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-400/40 focus-visible:ring-offset-2 focus-visible:ring-offset-canvas
        disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none disabled:shadow-none
        ${isShine ? "btn-shine" : ""}
        ${palette[variant] || palette.primary} ${sizes[size]} ${className}
      `}
      {...props}
    >
      {children}
    </button>
  );
}

export default Button;
