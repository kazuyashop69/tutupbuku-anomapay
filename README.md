# TutupBuku — Private Invoice & Payroll Links on AnomaPay

> **Get paid onchain without publishing your income.**
> Dibayar onchain tanpa memajang penghasilan.

Submission prototype for the **BNB Chain Privacy Hackathon**, **AnomaPay track —
“Onchain Privacy Made Easy”** (pool $10,000; closes 15 Jan 2027 23:59 UTC).

## The problem

Freelancers, creators and small teams in Southeast Asia increasingly get paid in
stablecoins on BNB Smart Chain — and a public wallet address turns their payslip into a
billboard. Every client can see the balance, the rates, and what every other client paid.
That destroys negotiating power and invites scams and extortion. The alternative, bank
transfers, is slow and expensive across borders.

Privacy here is not about hiding crime. It is ordinary commercial confidentiality — the
same reason payslips are not pinned to the office wall.

## The solution

TutupBuku is a UX layer on top of **AnomaPay's shielded pool on BNB Smart Chain** that
makes shielded payment feel like an ordinary invoice link:

1. **Create a private invoice** — amount + description in, link/QR out. No wallet address
   is exposed to the payer.
2. **Payer pays into the shielded pool** (ERC-20 on BSC, e.g. USDT). Inside the pool,
   transfers are visible only to the parties involved; the pool total is public, internal
   ownership is private.
3. **Settled status without public amounts** — anyone opening the link sees only
   “this invoice is paid”, never the amount, balance, or other clients.
4. **Selective-disclosure receipts** — issue a signed proof of one payment (amount, date,
   parties) for tax or audit, without exposing the whole history. Privacy with
   accountability, not blanket anonymity.
5. **Small-team payroll mode** — one salary list, many private links; each employee sees
   only their own salary.
6. **Gas abstraction** — fees paid from the asset being sent (AnomaPay feature), so users
   never need to hold BNB just to get paid.

## Run it

```bash
npm test        # 5 unit tests (pool conservation, privacy views, receipts, payroll)
npm run demo    # CLI walkthrough: invoice + payroll + public pool view
npm run serve   # demo website at http://localhost:4173
```

No dependencies. Node ≥ 18.

## What's in here

| Path | What |
|---|---|
| `src/shielded-pool.js` | Mock shielded pool (mint → shielded transfer → burn), invoices, HMAC selective-disclosure receipts, payroll |
| `src/demo.js` | CLI demo |
| `test/` | Unit tests |
| `website/` | Static interactive demo (landing, 3-step invoice demo, public/private toggle, payroll, threat model) |
| `docs/threat-model.md` | What is hidden, what still leaks |
| `docs/integration-plan.md` | Roadmap from simulation to real AnomaPay integration |
| `pitch/` | 90–120s video pitch script + rendered pitch video + final X post draft |

## Honest technical status

- This is an **LLM-assisted prototype**. The mint → shielded transfer → burn flow is
  **simulated locally** following AnomaPay's documentation. There is **no mainnet
  integration and no user funds**. The real integration map (AnomaPay app/SDK, Protocol
  Adapter on BSC, Permit2 forwarder) is in `docs/integration-plan.md`.
- **LLM disclosure:** concept, copy and prototype were made with LLM assistance, as this
  track explicitly welcomes LLM-assisted entries. Product decisions and review by a human.
- Privacy limits are stated plainly in `docs/threat-model.md`: deposits/withdrawals at the
  pool edge remain visible onchain; network metadata is out of scope.

## Why this fits “Onchain Privacy Made Easy”

The brief asks to make onchain privacy easier to **use or understand**. TutupBuku does
both: a product people already understand (invoice links, payroll) and an interactive
explanation of exactly what outsiders see vs. what stays private — clickable by a judge
in 60 seconds, no wallet or deposit required.
