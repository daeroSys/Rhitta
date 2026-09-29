"use client";

import { useEffect, useState } from "react";
import { Horizon } from "@stellar/stellar-sdk";
import { Coins, Loader2 } from "lucide-react";
import TransactionForm from "./TransactionForm";
import { useVaultStore } from "@/store/useVaultStore";

const server = new Horizon.Server("https://horizon-testnet.stellar.org");

export default function Dashboard() {
  const { address, currentBalance, setCurrentBalance } = useVaultStore();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!address) return;

    const fetchBalance = async () => {
      setLoading(true);
      try {
        const account = await server.loadAccount(address);
        const xlmBalance = account.balances.find((b) => b.asset_type === "native");
        if (xlmBalance) {
          setCurrentBalance(xlmBalance.balance);
        } else {
          setCurrentBalance("0.0000000");
        }
      } catch (error: any) {
        // Suppress 404 Not Found error (unfunded account) to prevent Next.js overlay
        if (error.response?.status !== 404) {
          console.error("Error fetching balance:", error);
        }
        setCurrentBalance("0.0000000"); // Usually means the account is not funded on testnet
      } finally {
        setLoading(false);
      }
    };
    
    fetchBalance();
    
    // Refresh balance every 10 seconds
    const interval = setInterval(fetchBalance, 10000);
    return () => clearInterval(interval);
  }, [address, setCurrentBalance]);

  return (
    <div className="glass-panel p-8 rounded-2xl w-full max-w-2xl relative overflow-hidden group">
      <div className="absolute inset-0 bg-gradient-to-br from-[var(--solar-glow)] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
      
      <div className="relative z-10 flex flex-col items-center">
        <h3 className="text-xl text-gray-400 font-medium mb-2">Available Balance</h3>
        <div className="flex items-center gap-4">
          <Coins className="w-8 h-8 text-[var(--solar-primary)]" />
          <div className="text-5xl font-bold font-mono tracking-tight text-white flex items-center h-16">
            {loading && currentBalance === "0" ? (
              <Loader2 className="w-8 h-8 animate-spin text-[var(--solar-primary)]" />
            ) : (
              <span>{currentBalance || "0.0000000"}</span>
            )}
            <span className="text-2xl text-[var(--solar-primary)] ml-3 font-sans">XLM</span>
          </div>
        </div>
        
        {currentBalance === "0.0000000" && !loading && (
          <p className="mt-4 text-sm text-amber-500 bg-amber-500/10 px-4 py-2 rounded-lg border border-amber-500/20">
            It looks like this wallet doesn't have any Testnet XLM yet. You can fund it using the Stellar Friendbot!
          </p>
        )}
        
        <TransactionForm />
      </div>
    </div>
  );
}
