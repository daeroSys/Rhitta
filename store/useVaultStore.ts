import { create } from 'zustand';

interface VaultState {
  isConnected: boolean;
  address: string | null;
  network: string | null;
  isSubmitting: boolean;
  transactionError: string | null;
  currentBalance: string;
  setWallet: (address: string, network: string) => void;
  disconnectWallet: () => void;
  setIsSubmitting: (isSubmitting: boolean) => void;
  setTransactionError: (error: string | null) => void;
  setCurrentBalance: (balance: string) => void;
}

export const useVaultStore = create<VaultState>((set) => ({
  isConnected: false,
  address: null,
  network: null,
  isSubmitting: false,
  transactionError: null,
  currentBalance: '0',
  setWallet: (address, network) => set({ isConnected: true, address, network }),
  disconnectWallet: () => set({ isConnected: false, address: null, network: null, currentBalance: '0' }),
  setIsSubmitting: (isSubmitting) => set({ isSubmitting }),
  setTransactionError: (transactionError) => set({ transactionError }),
  setCurrentBalance: (currentBalance) => set({ currentBalance }),
}));
