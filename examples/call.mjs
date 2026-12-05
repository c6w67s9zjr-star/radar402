#!/usr/bin/env node
/**
 * Radar402 — minimal paid-call example (JavaScript, Base settlement).
 *
 * Makes ONE paid call to POST /api/token-radar-score on the Base accept.
 * The payment is an EIP-3009 `transferWithAuthorization` signature — GASLESS
 * for the payer: you need USDC on Base, but no ETH for gas. The facilitator
 * submits the transaction and pays the network fee.
 *
 * Setup:
 *   npm i @x402/fetch @x402/evm viem
 *   EVM_PRIVATE_KEY=0x<64 hex chars of a wallet holding USDC on Base> \
 *     node examples/call.mjs
 *
 * The key is read from the environment only and never leaves this machine:
 * it signs the payment authorization locally; only the signature is sent.
 *
 * Want a different endpoint? Change PATH (and the expected price):
 *   /api/token-radar-score       Base $0.008 · Solana $0.005 · Polygon $0.004
 *   /api/token-deep-report       $0.20 standard (temporarily $0.09 — see README)
 *   /api/token-forensic-report   $0.80 standard (temporarily $0.09 — see README)
 * This example registers only the Base (eip155:8453) scheme, so the client
 * can only ever select the Base accept.
 */

import { wrapFetchWithPayment, x402Client } from "@x402/fetch";
import { ExactEvmScheme } from "@x402/evm";
import { privateKeyToAccount } from "viem/accounts";

const ORIGIN = "https://pro.zero-orbit.online";
const PATH = "/api/token-radar-score";
const BASE_CAIP2 = "eip155:8453";

// The token to analyse: USDC on Base itself, chain to analyse: "base".
const BODY = {
  token: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913",
  chain: "base",
};

const key = process.env.EVM_PRIVATE_KEY;
if (!key) {
  console.error("Set EVM_PRIVATE_KEY to the 0x-prefixed private key of a wallet holding USDC on Base.");
  process.exit(1);
}
const account = privateKeyToAccount(key);
console.log(`Paying wallet: ${account.address}`);

const client = new x402Client();
client.register(BASE_CAIP2, new ExactEvmScheme(account));
const fetchWithPay = wrapFetchWithPayment(fetch, client);

const res = await fetchWithPay(ORIGIN + PATH, {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify(BODY),
});

console.log(`HTTP status: ${res.status}`);
console.log(JSON.stringify(await res.json(), null, 2));
