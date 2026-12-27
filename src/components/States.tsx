import { Loader2, PackageX } from 'lucide-react';

export function PageLoader() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center">
      <Loader2 className="h-10 w-10 animate-spin text-accent-600" />
    </div>
  );
}

export function EmptyState({ title, subtitle, action }: { title: string; subtitle: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-navy-200 bg-white px-6 py-16 text-center">
      <PackageX className="h-12 w-12 text-navy-200" />
      <h3 className="font-display text-lg font-semibold text-navy-900">{title}</h3>
      <p className="max-w-sm text-sm text-navy-500">{subtitle}</p>
      {action}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-red-100 bg-red-50 px-6 py-16 text-center">
      <h3 className="font-display text-lg font-semibold text-red-800">Something went wrong</h3>
      <p className="max-w-sm text-sm text-red-600">{message}</p>
      {onRetry && (
        <button onClick={onRetry} className="btn-secondary mt-2">
          Try Again
        </button>
      )}
    </div>
  );
}
