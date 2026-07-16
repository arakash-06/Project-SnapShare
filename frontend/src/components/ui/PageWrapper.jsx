function PageWrapper({ children, className = "" }) {
  return (
    <div className={`animate-page-enter ${className}`}>
      {children}
    </div>
  );
}

export default PageWrapper;
