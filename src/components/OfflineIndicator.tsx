import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/usePWAInstall';

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 left-4 z-[75] flex items-center gap-2 rounded-md border border-[#92400E]/30 bg-[#78350F] px-3.5 py-2 text-xs font-medium text-[#FEF3C7] shadow-lg"
    >
      <WifiOff className="h-3.5 w-3.5 shrink-0" />
      <span>Offline mode — saved content remains available</span>
    </div>
  );
}
