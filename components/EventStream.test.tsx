import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import EventStream from './EventStream';

// Mock the lucide-react icons
vi.mock('lucide-react', () => ({
  Activity: () => <div data-testid="activity-icon" />
}));

describe('EventStream Component', () => {
  it('renders the loading state initially', () => {
    render(<EventStream />);
    
    expect(screen.getByText('Live Vault Activity')).toBeInTheDocument();
    expect(screen.getByText('Waiting for new deposits on Testnet...')).toBeInTheDocument();
  });
});
