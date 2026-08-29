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
