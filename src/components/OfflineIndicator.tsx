import React, { useState } from 'react';
import { WifiOff, Play, Zap } from 'lucide-react';
import { useOnlineStatus } from './usePWAInstall';
import { BUILTIN_OFFLINE_GAMES, type OfflineGame } from '../data/offlineGames';
import { OfflineGamePlayer } from './OfflineGamePlayer';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedGame, setSelectedGame] = useState<OfflineGame | null>(null);

  if (isOnline) {
    return null;
  }

  return (
    <>
      <aside aria-label="Connection Status" className="fixed bottom-4 left-4 z-50 flex items-center gap-3 rounded-2xl border border-amber-500/50 bg-amber-950/95 px-4 py-3 text-xs font-semibold text-amber-200 shadow-2xl backdrop-blur-md">
        <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-500/20 text-amber-400">
          <WifiOff className="h-4 w-4 animate-pulse" />
        </div>
        <div>
          <p className="font-bold text-white">You are Offline (No MB)</p>
          <p className="text-[11px] text-amber-300">Zero-data offline arcade is ready!</p>
        </div>
        <button
          onClick={() => setModalOpen(true)}
          className="ml-2 inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-3.5 py-2 text-xs font-bold text-slate-950 shadow-lg hover:bg-amber-400 transition-all whitespace-nowrap shrink-0"
        >
          <Zap className="h-3.5 w-3.5 fill-current" />
          Play Offline
        </button>
      </aside>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
          <div className="w-full max-w-2xl rounded-3xl border border-purple-900 bg-[#0f1218] p-6 text-slate-100 shadow-2xl max-h-[90vh] overflow-y-auto">
            {selectedGame ? (
              <OfflineGamePlayer
                game={selectedGame}
                onBack={() => setSelectedGame(null)}
              />
            ) : (
              <>
                <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/20 text-amber-400">
                      <Zap className="h-5 w-5" />
                    </span>
                    <div>
                      <h3 className="font-display text-lg font-bold text-white">Offline Zero-Data Arcade</h3>
                      <p className="text-xs text-slate-400">Play built-in arcade games without internet or MB!</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setModalOpen(false)}
                    className="rounded-xl border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-bold text-white hover:bg-slate-700"
                  >
                    Close
                  </button>
                </div>

                <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {BUILTIN_OFFLINE_GAMES.map((game) => (
                    <div
                      key={game.id}
                      className="group flex flex-col justify-between rounded-2xl border border-slate-800 bg-[#141a28] p-5 hover:border-blue-500/50 transition-all shadow-lg"
                    >
                      <div>
                        <span className={`inline-block rounded-lg bg-gradient-to-r ${game.color} px-3 py-1 text-[11px] font-bold text-white mb-3 shadow-md`}>
                          {game.categoryName}
                        </span>
                        <h4 className="font-display text-base font-bold text-white group-hover:text-cyan-300 transition-colors">
                          {game.title}
                        </h4>
                        <p className="mt-1.5 text-xs text-slate-300 leading-relaxed">
                          {game.description}
                        </p>
                      </div>

                      <button
                        onClick={() => setSelectedGame(game)}
                        className={`mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r ${game.color} py-2.5 text-xs font-bold text-white shadow-md hover:opacity-95 transition-all`}
                      >
                        <Play className="h-3.5 w-3.5 fill-current" />
                        Play Now
                      </button>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
};
