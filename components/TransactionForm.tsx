"use client";

import { useState } from "react";
import { Horizon, rpc, TransactionBuilder, Networks, Contract, nativeToScVal } from "@stellar/stellar-sdk";
import { StellarWalletsKit } from "@creit.tech/stellar-wallets-kit";
import { Send, CheckCircle, XCircle, ExternalLink, Loader2 } from "lucide-react";

const horizonServer = new Horizon.Server("https://horizon-testnet.stellar.org");
const rpcServer = new rpc.Server("https://soroban-testnet.stellar.org");
const CONTRACT_ID = "CCSTL7FB47XSBNLLIBX7DWGE4QGAL3FS5ZI3PXVTXNF6Y74JLMFBHBBD"; 
const NETWORK_PASSPHRASE = Networks.TESTNET;

import { useVaultStore } from "@/store/useVaultStore";

export default function TransactionForm() {
  const { address: publicKey, isSubmitting, setIsSubmitting, transactionError, setTransactionError } = useVaultStore();
  const [amount, setAmount] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");
  const [txHash, setTxHash] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || parseFloat(amount) <= 0) return;
    if (!publicKey) {
      setStatus("error");
      setMessage("Wallet not found. Please connect your wallet first.");
      return;
    }
    
    setStatus("loading");
    setIsSubmitting(true);
    setTransactionError(null);
    setMessage("Preparing smart contract transaction...");
    
    try {
      // 1. Get account to fetch sequence number
      const account = await horizonServer.loadAccount(publicKey);
      const amountInStroops = Math.floor(parseFloat(amount) * 10_000_000).toString();
      const contract = new Contract(CONTRACT_ID);
      
      // 2. Build the Soroban transaction
      let transaction = new TransactionBuilder(account, {
        fee: "100000",
        networkPassphrase: NETWORK_PASSPHRASE,
      })
      .addOperation(
        contract.call("deposit", 
          nativeToScVal(publicKey, { type: "address" }),
          nativeToScVal(amountInStroops, { type: "i128" })
        )
      )
      .setTimeout(30)
      .build();
      
      // 3. Simulate the transaction
      setMessage("Simulating contract execution...");
      const simulatedTx = await rpcServer.simulateTransaction(transaction);
      if (!rpc.Api.isSimulationSuccess(simulatedTx)) {
        throw new Error("Transaction simulation failed or insufficient balance for fee.");
      }
      
      // Assemble the final transaction with the required auth and resources from the simulation
      const preparedTx = rpc.assembleTransaction(transaction, simulatedTx).build();
      
      // 4. Request signature from WalletKit
      setMessage("Waiting for wallet signature...");
      let signResponse;
      try {
        signResponse = await StellarWalletsKit.signTransaction(preparedTx.toXDR(), { networkPassphrase: NETWORK_PASSPHRASE });
      } catch (err: any) {
        throw new Error("User rejected transaction");
      }
      
      const signedXdr = typeof signResponse === "string" ? signResponse : (signResponse as any).signedTxXdr;
      const signedTx = TransactionBuilder.fromXDR(signedXdr, NETWORK_PASSPHRASE);
      
      // 5. Submit to Soroban RPC
      setMessage("Submitting to network...");
      const sendResponse = await rpcServer.sendTransaction(signedTx);
      
      if (sendResponse.status === "ERROR") {
        throw new Error("Transaction failed during network submission.");
      }
      
      // 6. Wait for Soroban network to process the transaction
      setMessage("Waiting for block confirmation...");
      let txStatus;
      let attempts = 0;
      while (attempts < 20) {
        txStatus = await rpcServer.getTransaction(sendResponse.hash);
        if (txStatus.status !== rpc.Api.GetTransactionStatus.NOT_FOUND) {
          break;
        }
        await new Promise(resolve => setTimeout(resolve, 2000));
        attempts++;
      }
      
      if (!txStatus || txStatus.status === rpc.Api.GetTransactionStatus.FAILED) {
        throw new Error("Transaction failed on-chain execution.");
      }
      
      setStatus("success");
      setTxHash(sendResponse.hash);
      setAmount("");
    } catch (error: any) {
      console.error("Soroban Error:", error);
      setStatus("error");
      const errorMsg = error.message || String(error);
      
      // Specific error matching
      if (errorMsg.toLowerCase().includes("user rejected") || errorMsg.toLowerCase().includes("rejected")) {
        setMessage("User rejected transaction. Please try again.");
      } else if (errorMsg.toLowerCase().includes("wallet not found")) {
        setMessage("Wallet not found. Please connect your wallet first.");
      } else {
        setMessage(`Transaction failed: ${errorMsg}`);
      }
      setTransactionError(errorMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full mt-8 border-t border-white/10 pt-8">
      <h3 className="text-xl font-outfit font-medium mb-4">Deposit XLM to Smart Contract Vault</h3>
      
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <label className="text-sm text-gray-400">Deployed Contract ID</label>
          <input 
            type="text" 
            value={CONTRACT_ID} 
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
            <><Send className="w-5 h-5" /> Deposit to Vault Contract</>
          )}
        </button>
      </form>

      {status === "success" && (
        <div className="mt-6 bg-green-500/10 border border-green-500/20 rounded-xl p-4 flex flex-col items-center text-center gap-2 animate-in slide-in-from-bottom-2 fade-in">
          <CheckCircle className="w-8 h-8 text-green-500" />
          <h4 className="text-green-400 font-medium">Contract Execution Successful!</h4>
          <p className="text-sm text-gray-300">Your XLM has been deposited into the Soroban smart contract.</p>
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
          <h4 className="text-red-400 font-medium">Error Occurred</h4>
          <p className="text-sm text-gray-300 max-w-sm">{message}</p>
        </div>
      )}
    </div>
  );
}
