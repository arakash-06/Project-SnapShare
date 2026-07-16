import { useTheme } from "../../context/ThemeContext";

function Card({ children, className = "", padding = true, premium = false, animate = false, style, dark: forceDark }) {
  const { theme } = useTheme();
  const isDark = forceDark ?? theme === "dark";

  return (
    <div
      style={style}
      className={`
        rounded-2xl overflow-hidden transition-colors duration-500
        ${isDark
          ? "gradient-border bg-noir-800/60 text-white backdrop-blur-sm"
          : "bg-white border border-brand-200/60 text-brand-900 card-shadow"
        }
        ${premium ? "card-premium" : ""}
        ${animate ? "animate-scale-in" : ""}
        ${padding ? "p-6 md:p-8" : ""}
        ${className}
      `}
    >
      {children}
    </div>
  );
}

function CardHeader({ children, className = "" }) {
  const { theme } = useTheme();
  return (
    <div className={`px-4 md:px-6 py-5 border-b ${theme === "dark" ? "border-white/5" : "border-brand-100"} ${className}`}>
      {children}
    </div>
  );
}

function CardFooter({ children, className = "" }) {
  const { theme } = useTheme();
  return (
    <div className={`p-4 border-t ${theme === "dark" ? "border-white/5 bg-white/[0.02]" : "border-brand-100 bg-brand-50/50"} ${className}`}>
      {children}
    </div>
  );
}

Card.Header = CardHeader;
Card.Footer = CardFooter;

export default Card;
