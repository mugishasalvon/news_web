import { AlertCircle, Bell, CheckCircle, X } from 'lucide-react';

const ConfirmationMessageCard = ({ message = '', error = '', onDismiss }) => {
  const isError = Boolean(error);
  const text = error || message || 'No new confirmations.';
  const tone = isError
    ? 'border-red-200 bg-red-50 text-red-800'
    : message
      ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
      : 'border-slate-200 bg-slate-50 text-slate-700';
  const Icon = isError ? AlertCircle : message ? CheckCircle : Bell;

  return (
    <section className={`flex items-start gap-3 rounded-xl border p-4 ${tone}`} aria-live="polite">
      <Icon className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
      <div className="min-w-0 flex-1">
        <h2 className="text-sm font-semibold">Confirmation messages</h2>
        <p className="mt-1 text-sm">{text}</p>
      </div>
      {(message || error) && onDismiss && (
        <button type="button" onClick={onDismiss} className="rounded p-1 hover:bg-black/5" aria-label="Dismiss confirmation">
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      )}
    </section>
  );
};

export default ConfirmationMessageCard;
