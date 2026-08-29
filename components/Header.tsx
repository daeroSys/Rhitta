import { Wallet, LogOut, Sun } from "lucide-react";

interface HeaderProps {
  publicKey: string | null;
  isConnecting: boolean;
  error: string | null;
  onConnect: () => void;
  onDisconnect: () => void;
}

export default function Header({ publicKey, isConnecting, error, onConnect, onDisconnect }: HeaderProps) {
  return (
    <header className="w-full glass border-b p-4 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sun className="w-8 h-8 text-[var(--solar-primary)]" />
          <h1 className="text-xl font-bold tracking-tight font-outfit">Solar Vault</h1>
        </div>
        
        <div className="flex items-center gap-4">
          {error && <span className="text-red-400 text-sm hidden md:inline">{error}</span>}
          {publicKey ? (
            <div className="flex items-center gap-3">
              <span className="text-sm font-mono bg-white/10 px-3 py-1.5 rounded-full border border-white/20">
                {publicKey.slice(0, 5)}...{publicKey.slice(-4)}
              </span>
              <button 
                onClick={onDisconnect}
                className="p-2 hover:bg-white/10 rounded-full transition-colors border border-transparent hover:border-white/20"
                title="Disconnect"
              >
                <LogOut className="w-5 h-5 text-gray-300" />
              </button>
            </div>
          ) : (
            <button 
              onClick={onConnect}
              disabled={isConnecting}
              className="btn-primary flex items-center gap-2"
            >
              <Wallet className="w-5 h-5" />
              {isConnecting ? "Connecting..." : "Connect Freighter"}
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
