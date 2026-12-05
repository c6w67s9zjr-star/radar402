#!/usr/bin/env python3
"""
Radar402 — minimal paid-call example (Python, Base settlement).

Makes ONE paid call to POST /api/token-radar-score on the Base accept, using
the official `x402` Python package's httpx client. The payment is an EIP-3009
signature — gasless for the payer: you need USDC on Base, but no ETH for gas.

Setup:
    pip install "x402[httpx,evm]"
    EVM_PRIVATE_KEY=0x<64 hex chars of a wallet holding USDC on Base> \
        python examples/call.py

The key is read from the environment only and never leaves this machine:
it signs the payment authorization locally; only the signature is sent.

Other endpoints (same body shape):
    /api/token-radar-score       Base $0.008 · Solana $0.005 · Polygon $0.004
    /api/token-deep-report       $0.20 standard (temporarily $0.09 — see README)
    /api/token-forensic-report   $0.80 standard (temporarily $0.09 — see README)
"""

import asyncio
import os

from eth_account import Account
from x402 import x402Client
from x402.http.clients import x402HttpxClient
from x402.mechanisms.evm import EthAccountSigner
from x402.mechanisms.evm.exact.register import register_exact_evm_client

URL = "https://pro.zero-orbit.online/api/token-radar-score"

# The token to analyse: USDC on Base itself, chain to analyse: "base".
BODY = {
    "token": "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913",
    "chain": "base",
}


async def main() -> None:
    key = os.environ.get("EVM_PRIVATE_KEY")
    if not key:
        raise SystemExit(
            "Set EVM_PRIVATE_KEY to the 0x-prefixed private key of a wallet "
            "holding USDC on Base."
        )

    signer = EthAccountSigner(Account.from_key(key))
    client = x402Client()
    register_exact_evm_client(client, signer)

    async with x402HttpxClient(client) as http:
        resp = await http.post(URL, json=BODY)
        print(f"HTTP status: {resp.status_code}")
        print(resp.json())


if __name__ == "__main__":
    asyncio.run(main())
