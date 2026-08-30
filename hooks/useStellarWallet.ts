"use client";

import { useEffect, useState } from "react";
import { 
  StellarWalletsKit, 
  Networks
} from "@creit.tech/stellar-wallets-kit";
import { FreighterModule } from "@creit.tech/stellar-wallets-kit/modules/freighter";
import { AlbedoModule } from "@creit.tech/stellar-wallets-kit/modules/albedo";

let initialized = false;

export function useStellarWallet() {
  const [publicKey, setPublicKey] = useState<string | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!initialized) {
      try {
        StellarWalletsKit.init({
          network: Networks.TESTNET,
          modules: [
            new FreighterModule(),
            new AlbedoModule(),
          ],
        });
        initialized = true;
      } catch (e) {
        console.error("Failed to initialize wallet kit", e);
      }
    }
    
    // Check if there's already an active connection
    StellarWalletsKit.getAddress().then(({ address }) => {
      if (address) setPublicKey(address);
    }).catch(() => {
      // Ignored if not connected
    });
  }, []);

  const connect = async () => {
    setIsConnecting(true);
    setError(null);
    try {
      const { address } = await StellarWalletsKit.authModal();
      setPublicKey(address);
    } catch (e: any) {
      setError(e.message || "Failed to connect to wallet.");
    } finally {
      setIsConnecting(false);
    }
  };

  const disconnect = async () => {
    try {
      await StellarWalletsKit.disconnect();
    } catch (e) {}
    setPublicKey(null);
  };

  return { publicKey, isConnecting, error, connect, disconnect };
}
