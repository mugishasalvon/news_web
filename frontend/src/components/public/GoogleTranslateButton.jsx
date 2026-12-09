import { Languages } from 'lucide-react';

const GoogleTranslateButton = ({ loading, translated, error, onClick }) => (
  <div className="flex flex-wrap items-center gap-3">
    <button
      type="button"
      onClick={onClick}
      disabled={loading}
      className="inline-flex items-center gap-2 rounded-full border border-gray-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-gray-100 disabled:cursor-wait disabled:opacity-60"
    >
      <Languages className="h-4 w-4" aria-hidden="true" />
      {loading ? 'Translating…' : translated ? 'Show original' : 'Translate with Google'}
    </button>
    {error && <span role="alert" className="text-sm text-red-600">{error}</span>}
    {translated && <span className="text-xs text-gray-500">Machine translated by Google</span>}
  </div>
);

export default GoogleTranslateButton;
