import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      className="fixed bottom-4 right-4 z-50 flex items-center gap-2 rounded-xl border border-amber-300/60 bg-amber-950/90 px-3.5 py-2 text-xs font-medium text-amber-100 shadow-lg backdrop-blur-md"
      role="status"
      aria-live="polite"
    >
      <WifiOff className="h-4 w-4 text-amber-300 shrink-0" aria-hidden="true" />
      <span>وضع عدم الاتصال — يتم عرض المحتوى المخزن محلياً</span>
    </div>
  );
};
