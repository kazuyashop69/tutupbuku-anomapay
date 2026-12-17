# Threat model — what is hidden, what still leaks

TutupBuku inherits its privacy from AnomaPay's shielded pool. This document states the
boundaries plainly; a privacy product that oversells its guarantees is worse than none.

## Hidden (inside the shielded pool)

- **Shielded transfers**: amount, sender and recipient of transfers inside the pool are
  visible only to the parties involved.
- **Internal ownership**: the pool total is public; who owns what inside is private.
- **Invoice amounts and balances**: a TutupBuku link reveals only settled/open status.
- **Payroll amounts**: each employee's link reveals only their own salary to them.

## Still visible (pool edges and beyond)

- **Mint (deposit)**: amount and the public address depositing into the pool are visible
  onchain at entry.
- **Burn (withdrawal)**: amount and destination EVM address are visible at exit.
- **Edge correlation**: a unique amount entering and leaving the pool in a short window
  can be correlated by an observer, weakening privacy. Mitigations (round amounts,
  waiting periods, splitting) are UX guidance, not guarantees.
- **Network metadata**: IP addresses and timing of web requests are out of scope; users
  who need network-level privacy should use a VPN/Tor.
- **Counterparty knowledge**: the payer always knows what they paid and to whom; privacy
  protects against third parties and other clients, not against the counterparty.
- **Receipt disclosure**: a selective-disclosure receipt intentionally reveals one
  payment to its named audience. It reveals nothing about other invoices or balances.

## Compliance posture

- Selective-disclosure receipts exist precisely so users can meet tax/audit obligations
  without publishing their full history.
- Sanctions/AML screening, where legally required, happens at regulated edges
  (exchanges, on/off-ramps) — TutupBuku does not custody funds and cannot screen shielded
  transfers, and does not claim to.
- This prototype holds no funds and processes no real payments.
