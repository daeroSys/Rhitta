"use client";

import { useState, useEffect, useCallback } from "react";
import { isConnected, requestAccess, getAddress } from "@stellar/freighter-api";

export function useFreighter() {
  const [publicKey, setPublicKey] = useState<string | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const checkConnection = useCallback(async () => {
    try {
      const connected = await isConnected();
      if (connected) {
        const pubKey: any = await getAddress();
        if (pubKey && !pubKey.error) {
          const keyStr = typeof pubKey === "string" ? pubKey : (pubKey.address || pubKey.publicKey || Object.values(pubKey)[0] || "");
          setPublicKey(keyStr as string);
        }
      }
    } catch (e) {
      console.error("Error checking Freighter connection", e);
    }
  }, []);

  useEffect(() => {
    checkConnection();
  }, [checkConnection]);

  const connect = async () => {
    setIsConnecting(true);
    setError(null);
    try {
      const connected = await isConnected();
      if (!connected) {
        setError("Freighter wallet is not installed.");
        return;
      }
      
      const access = await requestAccess();
      if (access.error) {
        setError(access.error);
        return;
      }
      
      const pubKey: any = await getAddress();
      if (pubKey && !pubKey.error) {
        const keyStr = typeof pubKey === "string" ? pubKey : (pubKey.address || pubKey.publicKey || Object.values(pubKey)[0] || "");
        setPublicKey(keyStr as string);
      }
    } catch (e: any) {
      setError(e.message || "Failed to connect wallet.");
    } finally {
      setIsConnecting(false);
    }
  };

  const disconnect = () => {
    setPublicKey(null);
  };

  return { publicKey, isConnecting, error, connect, disconnect };
}
