#![no_std]
mod test;

use soroban_sdk::{contract, contractimpl, contracttype, symbol_short, Address, Env, token};

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct Escrow {
    pub depositor: Address,
    pub payee: Address,
    pub total_amount: i128,
    pub milestones_count: u32,
    pub milestones_approved: u32,
    pub is_active: bool,
}

#[contract]
pub struct RhittaVault;

#[contractimpl]
impl RhittaVault {
    /// Initialize a deposit with milestones.
    /// The depositor sends the full amount to this contract.
    pub fn deposit_with_milestones(
        env: Env,
        token: Address,
        depositor: Address,
        payee: Address,
        total_amount: i128,
        milestones_count: u32,
    ) {
        depositor.require_auth();
        
        if total_amount <= 0 {
            panic!("Amount must be greater than zero");
        }
        if milestones_count == 0 {
            panic!("Milestones count must be at least 1");
        }

        // Transfer funds from depositor to the contract
        let token_client = token::Client::new(&env, &token);
        token_client.transfer(&depositor, &env.current_contract_address(), &total_amount);

        let escrow = Escrow {
            depositor: depositor.clone(),
            payee,
            total_amount,
            milestones_count,
            milestones_approved: 0,
            is_active: true,
        };

        // Store escrow state per depositor for simplicity
        env.storage().persistent().set(&depositor, &escrow);

        // Stream real-time event
        env.events().publish((symbol_short!("deposit"), depositor), total_amount);
    }

    /// Approve the next milestone. Only the depositor can call this.
    /// Releases the portion of funds to the payee.
    pub fn approve_milestone(env: Env, token: Address, depositor: Address) {
        depositor.require_auth();
        
        let mut escrow: Escrow = env.storage().persistent().get(&depositor).expect("Escrow not found");
        
        if !escrow.is_active {
            panic!("Escrow is not active");
        }
        if escrow.milestones_approved >= escrow.milestones_count {
            panic!("All milestones already approved");
        }

        let milestone_amount = escrow.total_amount / (escrow.milestones_count as i128);

        // Transfer funds from contract to payee
        let token_client = token::Client::new(&env, &token);
        token_client.transfer(&env.current_contract_address(), &escrow.payee, &milestone_amount);

        escrow.milestones_approved += 1;
        
        if escrow.milestones_approved == escrow.milestones_count {
            escrow.is_active = false;
        }

        env.storage().persistent().set(&depositor, &escrow);
        
        // Stream real-time event
        env.events().publish((symbol_short!("approved"), depositor), milestone_amount);
    }

    /// Refund any remaining funds back to the depositor and close the escrow.
    pub fn refund(env: Env, token: Address, depositor: Address) {
        depositor.require_auth();
        
        let mut escrow: Escrow = env.storage().persistent().get(&depositor).expect("Escrow not found");
        
        if !escrow.is_active {
            panic!("Escrow is not active");
        }

        let total_approved = (escrow.total_amount / (escrow.milestones_count as i128)) * (escrow.milestones_approved as i128);
        let remaining_amount = escrow.total_amount - total_approved;

        if remaining_amount > 0 {
            let token_client = token::Client::new(&env, &token);
            token_client.transfer(&env.current_contract_address(), &depositor, &remaining_amount);
        }

        escrow.is_active = false;
        env.storage().persistent().set(&depositor, &escrow);

        // Stream real-time event
        env.events().publish((symbol_short!("refunded"), depositor), remaining_amount);
    }
}