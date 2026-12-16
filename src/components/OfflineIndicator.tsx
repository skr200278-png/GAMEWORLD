import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from './usePWAInstall';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <aside aria-label="Connection Status" className="fixed bottom-4 left-4 z-50 flex items-center gap-2.5 rounded-xl border border-amber-500/40 bg-amber-950/90 px-4 py-2.5 text-xs font-medium text-amber-200 shadow-2xl backdrop-blur-md">
      <WifiOff className="h-4 w-4 animate-pulse text-amber-400" />
      <span>Offline Mode — Cached games and history available.</span>
    </aside>
  );
};
