function PageHeader({ title, subtitle, onBack, action, children }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div className="flex items-center gap-3">
        {onBack && (
          <button
            onClick={onBack}
            type="button"
            className="p-2 border border-brand-200 hover:bg-brand-50 rounded-xl transition bg-white text-brand-600 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-400/50"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
            </svg>
          </button>
        )}
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-brand-900 tracking-tight">
            {title}
          </h1>
          {subtitle && (
            <p className="text-brand-500 text-sm mt-0.5">{subtitle}</p>
          )}
        </div>
      </div>
      {action || children}
    </div>
  );
}

export default PageHeader;
