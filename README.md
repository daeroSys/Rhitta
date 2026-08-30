# B2B Solar Vault ☀️

A Level 3 Stellar dApp built with React, Next.js, and Tailwind CSS. This application allows users to connect multiple Stellar wallets (Freighter, Albedo, WalletConnect) via the `@creit.tech/stellar-wallets-kit`, and deposit Testnet XLM into a secure Soroban Smart Contract.

## Features
- **Multi-Wallet Connection:** Seamless integration with `@creit.tech/stellar-wallets-kit` for Freighter, Albedo, and WalletConnect.
- **Smart Contract Invocation:** Calls the `deposit` function on a deployed Soroban smart contract using `@stellar/stellar-sdk` and `SorobanRpc`.
- **Live Event Streaming:** Real-time polling of contract events to display recent deposits instantly.
- **Robust Error Handling:** Specific UI feedback for missing wallets, user rejections, and chain transaction failures.
- **Modern UI:** A stunning dark-mode glassmorphism design.

## Submission Requirements

- **Live Demo Link:** `https://rhitta-nine.vercel.app/`
- **Demo Video Link:** `https://drive.google.com/drive/folders/1uisYy_1e3sPMOEGh7HnCN69TGH19wqsW?usp=sharing`
- **Deployed Contract Address:** `CCSTL7FB47XSBNLLIBX7DWGE4QGAL3FS5ZI3PXVTXNF6Y74JLMFBHBBD`
- **Transaction Hash of a Contract Call:** `3c6fc97ee09558e75236d03d0847419872edc4f14f63a5fe61ef4cf43633fda8`

## Verification Screenshots

### 1. Mobile Responsive UI
![Mobile UI](./public/screenshots/phone.png)

### 2. CI/CD Pipeline Running
![CI/CD Pipeline](./public/screenshots/pipeline.png)

### 3. Test Output (3+ Passing Tests)
![Test Output](./public/screenshots/test-output.png)

## App Screenshots

### 1. Wallet Options Available
![Wallet Options](./public/screenshots/wallet-options.png)

### 2. Wallet Connected State
![Wallet Connected State](./public/screenshots/connected.png)

### 3. Balance Displayed
![Balance Displayed](./public/screenshots/balance.png)

### 4. Successful Testnet Transaction
![Successful Testnet Transaction](./public/screenshots/success.png)

### 5. Transaction Result is Shown to the User
![Transaction Result](./public/screenshots/transaction.png)

## Running Locally

### Prerequisites
- Node.js (v18 or higher)
- [Freighter Browser Extension](https://www.freighter.app/) or Albedo Wallet.
- Set your wallet to the **Stellar Testnet**.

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

5. Connect your wallet using the "Connect Wallet" button, which will open the multi-wallet modal.

6. Make a test transaction to send XLM to the smart contract vault. Review the transaction in your wallet and approve it.

7. Verify the transaction result on the application and watch the live event stream update!

8. Verify the transaction on the Stellar Testnet Explorer: [https://stellar.expert/explorer/testnet/tx/](https://stellar.expert/explorer/testnet/tx/)

### Testing the Smart Contract (Optional)

If you'd like to run the Rust smart contract tests locally:

1. Ensure you have Rust and the `wasm32v1-none` target installed:
```bash
rustup default stable
rustup target add wasm32v1-none
```

2. Navigate to the contract directory and run the tests:
```bash
cd contracts/hello-world
cargo test
```

