function EmptyState({ icon, title, description, action }) {
  return (
    <div className="text-center py-16 bg-white border border-brand-200/80 rounded-2xl card-shadow">
      {icon && (
        <div className="w-12 h-12 rounded-xl bg-brand-50 border border-brand-200 flex items-center justify-center mx-auto text-brand-500">
          {icon}
        </div>
      )}
      <h3 className="font-semibold text-brand-800 mt-4">{title}</h3>
      {description && (
        <p className="text-brand-500 text-sm mt-1 max-w-xs mx-auto">{description}</p>
      )}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

export default EmptyState;
