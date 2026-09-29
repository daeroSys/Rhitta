import { describe, it, expect, beforeEach } from 'vitest';
import { useVaultStore } from './useVaultStore';

describe('useVaultStore', () => {
  beforeEach(() => {
    // Reset store before each test
    useVaultStore.setState({
      isConnected: false,
      address: null,
      network: null,
      isSubmitting: false,
      transactionError: null,
      currentBalance: '0',
    });
  });

  it('should initialize with default state', () => {
    const state = useVaultStore.getState();
    expect(state.isConnected).toBe(false);
    expect(state.address).toBeNull();
    expect(state.isSubmitting).toBe(false);
  });

  it('should connect wallet', () => {
    useVaultStore.getState().setWallet('GCABC123', 'TESTNET');
    const state = useVaultStore.getState();
    expect(state.isConnected).toBe(true);
    expect(state.address).toBe('GCABC123');
    expect(state.network).toBe('TESTNET');
  });

  it('should disconnect wallet', () => {
    useVaultStore.getState().setWallet('GCABC123', 'TESTNET');
    useVaultStore.getState().disconnectWallet();
    const state = useVaultStore.getState();
    expect(state.isConnected).toBe(false);
    expect(state.address).toBeNull();
  });
});
