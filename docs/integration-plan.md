# Integration plan — from simulation to real AnomaPay

Current state: local simulation of the documented AnomaPay flow
(`src/shielded-pool.js`). No mainnet calls, no funds. This is the roadmap to replace each
simulated step with the real primitive, per AnomaPay documentation
(https://docs.anoma.net/anoma-pay-introduction).

## Step mapping

| TutupBuku step | Simulated today | Real AnomaPay primitive |
|---|---|---|
| Payer pays invoice link | `pool.mint()` + `pool.transfer()` | Deposit ERC-20 (USDT on BSC) into the shielded pool via the AnomaPay app/SDK; shielded transfer to the payee's shielded address |
| Payee receives | internal balance map | Shielded balance in the payee's AnomaPay account |
| Payee cashes out | `pool.burn()` | Withdraw (burn) to any EVM wallet on BSC |
| Gas | not modeled | Gas abstraction: fees paid from the sent asset (AnomaPay feature) |
| Receipt | HMAC-signed JSON | Same design; anchor receipt hash onchain optionally for timestamping |
| Payroll | loop of invoices | Batch of shielded transfers from one mint, one link per employee |

## Integration milestones

1. **M1 — Read-only**: link AnomaPay account, display shielded balance/status via SDK.
2. **M2 — Invoice payment**: payer flow through AnomaPay app deep link / SDK transfer;
   invoice status from shielded-transfer confirmation.
3. **M3 — Payroll batch + receipts**: batch transfers, receipt anchoring, Indonesian +
   English UI.
4. **M4 — Hardening**: edge-correlation UX guidance (round amounts, delay suggestions),
   accessibility, audit of the receipt-signing service.

## Open questions for the AnomaPay team

- Public SDK / API surface for third-party invoice links and payment-status callbacks.
- Shielded-address format suitable for embedding in a shareable link/QR.
- Fee schedule for gas abstraction on BSC and supported ERC-20 assets.
- Testnet availability for integration testing without mainnet funds.
