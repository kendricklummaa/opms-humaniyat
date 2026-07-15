const PageHeader = ({ title, subtitle, action }) => (
  <div className="flex flex-col gap-3 mb-5 sm:mb-6 sm:flex-row sm:items-center sm:justify-between">
    <div>
      <h1 className="text-xl sm:text-2xl font-semibold text-gray-900 leading-tight">{title}</h1>
      {subtitle && <p className="text-sm text-gray-500 mt-0.5">{subtitle}</p>}
    </div>
    {action && <div className="shrink-0 w-full sm:w-auto">{action}</div>}
  </div>
);

export default PageHeader;
