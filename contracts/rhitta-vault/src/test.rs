#![cfg(test)]
extern crate std;

use super::*;
use soroban_sdk::{testutils::{Address as _, MockAuth, MockAuthInvoke}, Address, Env, IntoVal};
use soroban_sdk::token::Client as TokenClient;
use soroban_sdk::token::StellarAssetClient;

fn setup_test() -> (Env, RhittaVaultClient<'static>, Address, StellarAssetClient<'static>, Address, Address) {
    let env = Env::default();
    env.mock_all_auths();

    let contract_id = env.register(RhittaVault, ());
    let client = RhittaVaultClient::new(&env, &contract_id);

    // Setup mock token
    let token_admin = Address::generate(&env);
    let token_contract = env.register_stellar_asset_contract_v2(token_admin.clone());
    let token_client = TokenClient::new(&env, &token_contract.address());
    let stellar_asset_client = StellarAssetClient::new(&env, &token_contract.address());

    // Setup users
    let depositor = Address::generate(&env);
    let payee = Address::generate(&env);

    // Mint tokens
    stellar_asset_client.mint(&depositor, &1000);

    (env, client, token_contract.address(), stellar_asset_client, depositor, payee)
}

#[test]
fn test_deposit_with_milestones() {
    let (env, client, token, _asset, depositor, payee) = setup_test();

    let total_amount = 500;
    let milestones = 5;

    client.deposit_with_milestones(&token, &depositor, &payee, &total_amount, &milestones);

    // Verify token balances
    let token_client = TokenClient::new(&env, &token);
    assert_eq!(token_client.balance(&depositor), 500); // 1000 - 500
    assert_eq!(token_client.balance(&client.address), 500);
}

#[test]
fn test_approve_milestone() {
    let (env, client, token, _asset, depositor, payee) = setup_test();

    client.deposit_with_milestones(&token, &depositor, &payee, &600, &3);

    // Approve one milestone (amount should be 600 / 3 = 200)
    client.approve_milestone(&token, &depositor);

    let token_client = TokenClient::new(&env, &token);
    assert_eq!(token_client.balance(&payee), 200);
    assert_eq!(token_client.balance(&client.address), 400); // 600 - 200
    
    // Approve remaining milestones
    client.approve_milestone(&token, &depositor);
    client.approve_milestone(&token, &depositor);
    
    assert_eq!(token_client.balance(&payee), 600);
    assert_eq!(token_client.balance(&client.address), 0);
}

#[test]
#[should_panic(expected = "Escrow is not active")]
fn test_approve_after_all_milestones() {
    let (_env, client, token, _asset, depositor, payee) = setup_test();

    client.deposit_with_milestones(&token, &depositor, &payee, &600, &2);

    client.approve_milestone(&token, &depositor);
    client.approve_milestone(&token, &depositor);
    
    // Should panic
    client.approve_milestone(&token, &depositor);
}

#[test]
fn test_refund() {
    let (env, client, token, _asset, depositor, payee) = setup_test();

    client.deposit_with_milestones(&token, &depositor, &payee, &1000, &4);

    // Approve one milestone
    client.approve_milestone(&token, &depositor); // 250 to payee

    // Refund
    client.refund(&token, &depositor);

    let token_client = TokenClient::new(&env, &token);
    
    // Depositor had 1000 initially, spent 1000, got 750 back -> 750 balance
    assert_eq!(token_client.balance(&depositor), 750);
    assert_eq!(token_client.balance(&payee), 250);
    assert_eq!(token_client.balance(&client.address), 0);
}