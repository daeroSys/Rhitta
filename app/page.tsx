"use client";

import Header from "@/components/Header";
import Dashboard from "@/components/Dashboard";
import EventStream from "@/components/EventStream";
import { useStellarWallet } from "@/hooks/useStellarWallet";

export default function Home() {
  const { publicKey, isConnecting, error, connect, disconnect } = useStellarWallet();

  return (
    <div className="min-h-screen flex flex-col relative z-10">
      <Header 
        publicKey={publicKey}
        isConnecting={isConnecting}
        error={error}
        onConnect={connect}
        onDisconnect={disconnect}
      />
      
      <main className="flex-1 flex flex-col items-center p-6 mt-12 gap-8">
        {!publicKey ? (
          <div className="glass-panel p-12 rounded-3xl max-w-2xl w-full text-center">
            <h2 className="text-4xl font-bold mb-6 font-outfit bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">
              Solar Energy Portal
            </h2>
            <p className="text-gray-300 text-lg mb-8 leading-relaxed">
              Join the decentralized energy revolution. Connect your Stellar wallet to deposit XLM and directly fund global solar energy initiatives.
            </p>
            <button 
              onClick={connect}
              disabled={isConnecting}
              className="btn-primary text-lg px-8 py-4 shadow-[0_0_20px_var(--solar-glow)]"
            >
              {isConnecting ? "Connecting Wallet..." : "Connect to Get Started"}
            </button>
          </div>
        ) : (
          <>
            <Dashboard publicKey={publicKey} />
            <EventStream />
          </>
        )}
      </main>
    </div>
  );
}
