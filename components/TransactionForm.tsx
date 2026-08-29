"use client";

import { useState } from "react";
import { Horizon, TransactionBuilder, Networks, Asset, Operation } from "@stellar/stellar-sdk";
import { signTransaction } from "@stellar/freighter-api";
import { Send, CheckCircle, XCircle, ExternalLink, Loader2 } from "lucide-react";

const server = new Horizon.Server("https://horizon-testnet.stellar.org");
// Hardcoded destination vault address (funded on Testnet)
const DESTINATION = "GD4TXOSK4SOP6U4ZG4IVU6MEGPZBCBIV2SR2JUMAIJGXMF55PXUQWQOU"; 
const NETWORK_PASSPHRASE = Networks.TESTNET;

export default function TransactionForm({ publicKey }: { publicKey: string }) {
  const [amount, setAmount] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");
  const [txHash, setTxHash] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || parseFloat(amount) <= 0) return;
    
    setStatus("loading");
    setMessage("Building transaction...");
    
    try {
      // 1. Get account to fetch sequence number
      const account = await server.loadAccount(publicKey);
      
      // 2. Build the transaction
      const transaction = new TransactionBuilder(account, {
        fee: "100",
        networkPassphrase: NETWORK_PASSPHRASE,
      })
      .addOperation(
        Operation.payment({
          destination: DESTINATION,
          asset: Asset.native(),
          amount: amount,
        })
      )
      .setTimeout(30)
      .build();
      
      const xdr = transaction.toXDR();
      
      // 3. Request signature from Freighter
      setMessage("Waiting for wallet signature...");
      const signResponse = await signTransaction(xdr, { 
        network: "TESTNET",
        networkPassphrase: NETWORK_PASSPHRASE 
      });
      
      if ((signResponse as any).error) {
        throw new Error((signResponse as any).error);
      }
      
      const signedXdrString = (signResponse as any).signedTxXdr || signResponse;
      
      // 4. Submit the transaction to Horizon
      setMessage("Submitting to network...");
      const tx = TransactionBuilder.fromXDR(signedXdrString, NETWORK_PASSPHRASE);
      const result = await server.submitTransaction(tx);
      
      setStatus("success");
      setTxHash(result.hash);
      setAmount("");
    } catch (error: any) {
      if (error.response?.status === 404) {
        setStatus("error");
        setMessage(`Your connected wallet (${publicKey.slice(0, 5)}...${publicKey.slice(-4)}) is not funded on Testnet. Please fund it using Friendbot.`);
      } else if (error.response?.data?.extras?.result_codes) {
        console.error("Horizon Error:", error.response.data);
        const codes = error.response.data.extras.result_codes;
        let reason = codes.transaction;
        if (reason === "tx_failed" && codes.operations) {
          reason += ` (${codes.operations.join(", ")})`;
        }
        setStatus("error");
        setMessage(`Stellar Network Error: ${reason}.`);
      } else {
        console.warn("Raw error:", error);
        setStatus("error");
        const errorMsg = error.message || (error.response ? JSON.stringify(error.response.data || "{}") : String(error));
        setMessage(errorMsg === "{}" || errorMsg === "[object Object]" ? "User rejected the transaction or submission failed." : errorMsg);
      }
    }
  };

  return (
    <div className="w-full mt-8 border-t border-white/10 pt-8">
      <h3 className="text-xl font-outfit font-medium mb-4">Deposit XLM to Vault</h3>
      
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <label className="text-sm text-gray-400">Destination Vault (Hardcoded)</label>
          <input 
            type="text" 
            value={DESTINATION} 
            disabled 
            className="bg-white/5 border border-white/10 rounded-lg p-3 text-sm font-mono text-gray-500 w-full"
          />
        </div>
        
        <div className="flex flex-col gap-2">
          <label className="text-sm text-gray-400">Amount (XLM)</label>
          <div className="relative">
            <input 
              type="number" 
              step="0.0000001"
              min="0"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              required
              disabled={status === "loading"}
              className="bg-white/5 border border-white/20 rounded-lg p-3 pr-16 text-lg w-full focus:outline-none focus:border-[var(--solar-primary)] focus:ring-1 focus:ring-[var(--solar-primary)] transition-all"
            />
            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 font-medium">XLM</span>
          </div>
        </div>
        
        <button 
          type="submit" 
          disabled={status === "loading" || !amount}
          className="btn-primary mt-2 flex items-center justify-center gap-2 py-3 disabled:opacity-50 disabled:cursor-not-allowed w-full"
        >
          {status === "loading" ? (
            <><Loader2 className="w-5 h-5 animate-spin" /> {message}</>
          ) : (
            <><Send className="w-5 h-5" /> Deposit to Vault</>
          )}
        </button>
      </form>

      {status === "success" && (
        <div className="mt-6 bg-green-500/10 border border-green-500/20 rounded-xl p-4 flex flex-col items-center text-center gap-2 animate-in slide-in-from-bottom-2 fade-in">
          <CheckCircle className="w-8 h-8 text-green-500" />
          <h4 className="text-green-400 font-medium">Deposit Successful!</h4>
          <p className="text-sm text-gray-300">Your XLM has been sent to the solar vault.</p>
          <a 
            href={`https://stellar.expert/explorer/testnet/tx/${txHash}`}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-1 text-sm text-[var(--solar-primary)] hover:underline mt-2 bg-white/5 px-4 py-2 rounded-lg"
          >
            View on Stellar Expert <ExternalLink className="w-4 h-4" />
          </a>
        </div>
      )}

      {status === "error" && (
        <div className="mt-6 bg-red-500/10 border border-red-500/20 rounded-xl p-4 flex flex-col items-center text-center gap-2 animate-in slide-in-from-bottom-2 fade-in">
          <XCircle className="w-8 h-8 text-red-500" />
          <h4 className="text-red-400 font-medium">Transaction Failed</h4>
          <p className="text-sm text-gray-300 max-w-sm">{message}</p>
        </div>
      )}
    </div>
  );
}
