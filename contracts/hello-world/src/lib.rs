#![no_std]
mod test;

use soroban_sdk::{contract, contractimpl, symbol_short, Address, Env, token};

#[contract]
pub struct RhittaVault;

#[contractimpl]
impl RhittaVault {
    // Inter-contract communication: Calls the Stellar Token Contract to transfer funds
    pub fn deposit(env: Env, token: Address, from: Address, amount: i128) {
        from.require_auth();
        
        // Call the external token contract
        let token_client = token::Client::new(&env, &token);
        token_client.transfer(&from, &env.current_contract_address(), &amount);

        // Update local ledger
        let key = symbol_short!("Balance");
        let current_balance: i128 = env.storage().instance().get(&key).unwrap_or(0);
        env.storage().instance().set(&key, &(current_balance + amount));

        // Stream real-time event
        env.events().publish((symbol_short!("deposit"), from), amount);
    }
}