const Spinner = ({ text = 'Loading...' }) => (
  <div className="flex flex-col items-center justify-center py-16 gap-3">
    <div className="w-8 h-8 border-4 border-brand-100 border-t-brand-500 rounded-full animate-spin" />
    <p className="text-sm text-gray-400">{text}</p>
  </div>
);

export default Spinner;
