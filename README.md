# B2B Solar Vault ☀️

A Level 1 Stellar dApp built with React, Next.js, and Tailwind CSS. This application allows users to connect their Freighter wallet and deposit Testnet XLM into a secure Solar Energy Vault.

## Features
- **Wallet Connection:** Seamless integration with `@stellar/freighter-api` for secure authentication.
- **Real-time Balances:** Live fetching of native XLM balances from the Stellar Horizon Testnet.
- **Secure Transactions:** Built-in transaction signing and submission to the network using `@stellar/stellar-sdk`.
- **Modern UI:** A stunning dark-mode glassmorphism design.

## Screenshots

### 1. Wallet Connected State
![Wallet Connected State](./public/screenshots/connected.png)

### 2. Balance Displayed
![Balance Displayed](./public/screenshots/balance.png)

### 3. Successful Testnet Transaction
![Successful Testnet Transaction](./public/screenshots/success.png)

### 4. Transaction Result is Shown to the User
![Transaction Result](./public/screenshots/transaction.png)

## Running Locally

### Prerequisites
- Node.js (v18 or higher)
- [Freighter Browser Extension](https://www.freighter.app/) installed and set to the **Testnet** network.

### Setup

1. Install dependencies:
```bash
npm install
```

2. Run the development server:
```bash
npm run dev
```

3. Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

4. Fund your account with Testnet XLM using [Friendbot](https://developers.stellar.org/docs/run-locally/friendbot/use-friendbot).

5. Make a test transaction to send 10 XLM to the vault address: [GDE744B2U5DURG36T6QJ6YF4I4Y2V2V2V2V2V2V2V2V2V2V2V2V2V](https://stellar.expert/explorer/testnet/account/GDE744B2U5DURG36T6QJ6YF4I4Y2V2V2V2V2V2V2V2V2V2V2V2V2)

6. Review the transaction in the wallet and approve it.

7. Verify the transaction result on the application.

8. Verify the transaction on the Stellar Testnet Explorer: [https://stellar.expert/explorer/testnet/tx/](https://stellar.expert/explorer/testnet/tx/)

