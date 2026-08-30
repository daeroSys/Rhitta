"use client";

import { useEffect, useState } from "react";
import { rpc, scValToNative } from "@stellar/stellar-sdk";
import { Activity } from "lucide-react";

const rpcServer = new rpc.Server("https://soroban-testnet.stellar.org");
const CONTRACT_ID = "CCSTL7FB47XSBNLLIBX7DWGE4QGAL3FS5ZI3PXVTXNF6Y74JLMFBHBBD";

interface ParsedEvent {
  id: string;
  ledger: number;
  depositor: string;
  amount: string;
}

export default function EventStream() {
  const [events, setEvents] = useState<ParsedEvent[]>([]);
  const [isPolling, setIsPolling] = useState(true);

  useEffect(() => {
    let timerId: NodeJS.Timeout;
    let currentStartLedger: number | undefined;

    const pollEvents = async () => {
      try {
        if (!currentStartLedger) {
          const network = await rpcServer.getLatestLedger();
          // Look back a few ledgers initially to catch recent events
          currentStartLedger = network.sequence - 100;
        }

        const response = await rpcServer.getEvents({
          startLedger: currentStartLedger,
          filters: [
            {
              type: "contract",
              contractIds: [CONTRACT_ID],
            }
          ],
          limit: 10,
        });

        if (response.events && response.events.length > 0) {
          const newEvents: ParsedEvent[] = response.events
            .filter(e => e.type === "contract")
            .map(e => {
              // The event structure defined in Rust:
              // topics: [symbol_short!("deposit"), depositor]
              // data/value: amount (i128)
              let depositor = "Unknown";
              let amount = "0";
              
              try {
                if (e.topic && e.topic.length > 1) {
                  // topic[1] should be the address
                  const addressVal = e.topic[1];
                  depositor = scValToNative(addressVal) as string;
                }
                if (e.value) {
                  // value is i128 amount
                  const rawAmount = scValToNative(e.value);
                  amount = (Number(rawAmount) / 10_000_000).toFixed(2); // Convert stroops to XLM
                }
              } catch (err) {
                console.error("Failed to parse event data", err);
              }

              return {
                id: e.id,
                ledger: Number(e.ledger),
                depositor,
                amount,
              };
            });

          setEvents(prev => {
            const combined = [...newEvents, ...prev];
            // Filter out duplicates by id
            const unique = Array.from(new Map(combined.map(item => [item.id, item])).values());
            // Sort by ledger descending
            return unique.sort((a, b) => b.ledger - a.ledger).slice(0, 10);
          });

          currentStartLedger = Number(response.events[response.events.length - 1].ledger) + 1;
        } else {
          // If no events, just advance the cursor to the latest ledger to avoid rescanning
          const network = await rpcServer.getLatestLedger();
          currentStartLedger = network.sequence;
        }
      } catch (e) {
        console.error("Event polling error:", e);
      }

      if (isPolling) {
        timerId = setTimeout(pollEvents, 5000);
      }
    };

    pollEvents();

    return () => {
      clearTimeout(timerId);
    };
  }, [isPolling]);

  return (
    <div className="w-full mt-8 border-t border-white/10 pt-8">
      <div className="flex items-center gap-2 mb-4">
        <Activity className="w-5 h-5 text-[var(--solar-primary)]" />
        <h3 className="text-xl font-outfit font-medium">Live Vault Activity</h3>
        <span className="relative flex h-3 w-3 ml-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[var(--solar-primary)] opacity-75"></span>
          <span className="relative inline-flex rounded-full h-3 w-3 bg-[var(--solar-primary)]"></span>
        </span>
      </div>

      <div className="bg-white/5 border border-white/10 rounded-xl overflow-hidden">
        {events.length === 0 ? (
          <div className="p-6 text-center text-sm text-gray-400 font-mono">
            Waiting for new deposits on Testnet...
          </div>
        ) : (
          <div className="divide-y divide-white/5">
            {events.map((event) => (
              <div key={event.id} className="p-4 flex items-center justify-between hover:bg-white/5 transition-colors animate-in fade-in">
                <div className="flex items-center gap-3">
                  <div className="bg-[var(--solar-primary)]/10 text-[var(--solar-primary)] px-2 py-1 rounded text-xs font-mono border border-[var(--solar-primary)]/20">
                    DEPOSIT
                  </div>
                  <div className="text-sm font-mono text-gray-300">
                    {event.depositor.slice(0, 4)}...{event.depositor.slice(-4)}
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-sm font-medium">
                    +{event.amount} XLM
                  </div>
                  <div className="text-xs text-gray-500 font-mono">
                    L: {event.ledger}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
