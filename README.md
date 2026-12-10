# Radar402 — client examples

[![Radar402 on x402-list](https://x402-list.com/badge/radar402.svg)](https://x402-list.com/services/radar402?utm_source=badge&utm_medium=referral&utm_campaign=embed)

**Radar402** is a live pay-per-call x402 API: send a token address, get a scored
token verdict + safety card (0–100, banded SAFE → EXTREME RISK) built from live
on-chain and security data. No accounts, no API keys — your agent pays per call
in USDC over the [x402 protocol](https://www.x402.org/) and gets the answer in
the same HTTP round trip.

- Landing page: https://pro.zero-orbit.online/
- llms.txt: https://pro.zero-orbit.online/llms.txt
- OpenAPI spec (free): https://pro.zero-orbit.online/openapi.json
- Health (free): https://pro.zero-orbit.online/health
- Listing: https://www.x402scan.com/server/d8425b3f-37c3-40f3-a9dc-d186a29cf89c
- Contact: hello@zero-orbit.online

This repository is **client snippets and real sample outputs only** — the API
itself is hosted at the base URL above.

## Endpoints

All three endpoints take the same JSON body:
`{"token": "<contract or mint address>", "chain": "<chain>"}`
where `chain` (the chain to *analyse*) is one of
`ethereum | base | arbitrum | optimism | polygon | bsc | avalanche | solana`.

| Endpoint | What you get | Price (USDC) |
|---|---|---|
| `POST /api/token-radar-score` | Verdict + safety card: score, band, per-signal breakdown, sources, confidence | Base $0.008 · Solana $0.005 · Polygon $0.004 |
| `POST /api/token-deep-report` | Micro card + top-25 holders, deployer dossier, LP lock detail, wash-trading headlines, contract deep checks, narrative | $0.20 flat (standard) |
| `POST /api/token-forensic-report` | Deep + top-100 holder clusters, cross-chain deployer dossier, LP movement timeline, full wash-trading detail | $0.80 flat (standard) |

> **Temporary verification price:** while the premium listings pass PayAPI's
> funded verification, both premium endpoints are temporarily **$0.09** per call
> on all settlement networks. The standard prices above will be restored once
> the listings go live. Always check the live 402 response before paying — it
> is the authoritative price.

## Payment

- Protocol: x402 v1 + v2, scheme `exact`, asset USDC.
- Settlement networks (the network you *pay* on — independent of the chain analysed): Base, Solana, Polygon.
- Facilitators: PayAI; Coinbase CDP for Base v2. Payment is an EIP-3009
  signature on EVM — gasless for the payer (you need USDC, no gas token).

| Settlement network | USDC asset | payTo |
|---|---|---|
| Base | `0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913` | `0xAF7d3eAc06bEd94ACAdcab68c55Ea626d82D9915` |
| Solana | `EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v` | `AfRirTZ1gpb8W6Vfgx8vifFTovQhTLkUq7z1s8QsfNZg` |
| Polygon | `0x3c499c542cEF5E3811e1192ce70d8cC03d5c3359` | `0xAF7d3eAc06bEd94ACAdcab68c55Ea626d82D9915` |

## Examples

- [`examples/call.mjs`](examples/call.mjs) — JavaScript (Node 20+):
  `@x402/fetch` + `@x402/evm` signer from the `EVM_PRIVATE_KEY` env var.
  Pays on Base by default.
- [`examples/call.py`](examples/call.py) — Python 3.10+:
  the `x402` package's httpx client (`x402[httpx,evm]`), same env var.

```bash
# JavaScript
npm i @x402/fetch @x402/evm viem
EVM_PRIVATE_KEY=0x… node examples/call.mjs

# Python
pip install "x402[httpx,evm]"
EVM_PRIVATE_KEY=0x… python examples/call.py
```

> ⚠️ The examples sign whatever payment the live 402 asks for. Before running
> them with real funds, make an unpaid call first and confirm the amount,
> asset and `payTo` match the table above.

## Samples (real outputs)

- [`samples/sample-token-radar-score.json`](samples/sample-token-radar-score.json) — verdict + safety card for USDC on Base (score 92, SAFE)
- [`samples/sample-deep-report.json`](samples/sample-deep-report.json) — Deep report for USDC on Base

Scores are risk signals computed from public on-chain data, not financial advice.

## Free token checks on Telegram

Prefer chat over API calls? [@ZeroOrbit402Bot](https://t.me/ZeroOrbit402Bot?start=gh_radar) runs the Radar402 safety verdict + the Smart402 smart-money view as a free Telegram bot — paste any Solana or EVM contract in DM, or [add the bot to your group](https://t.me/ZeroOrbit402Bot?startgroup) for in-chat checks. For groups, the group plan (1000 Stars ≈ $19.99 / 30 days) adds auto-scan of posted contracts, 1,000 checks/day and change alerts for liquidity pulled (≥50% drop), deployer selling, top holders dumping and mint/freeze authority changes.
