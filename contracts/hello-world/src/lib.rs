#![no_std]
use soroban_sdk::{contract, contractimpl, symbol_short, Address, Env};

#[contract]
pub struct RhittaVault;

#[contractimpl]
impl RhittaVault {
    pub fn deposit(env: Env, depositor: Address, amount: i128) {
        depositor.require_auth();
        
        let key = symbol_short!("Balance");
        let current_balance: i128 = env.storage().instance().get(&key).unwrap_or(0);
        env.storage().instance().set(&key, &(current_balance + amount));

        // Publish a real-time event for the frontend to stream
        env.events().publish((symbol_short!("deposit"), depositor), amount);
    }
}