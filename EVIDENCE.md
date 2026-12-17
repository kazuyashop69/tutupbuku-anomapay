# Bukti jalan TutupBuku — 2026-12-17T07:52:59+00:00

## npm test
✔ mint -> shielded transfer -> burn conserves pool total (2.864263ms)
✔ public view hides internal ownership and transfers (0.412138ms)
✔ invoice public view hides amount; receipt discloses selectively (1.10093ms)
✔ payroll: each employee link shows only settled status publicly (0.611586ms)
✔ rejects overdraft and double payment (0.510315ms)
ℹ pass 5
ℹ fail 0

## npm run demo (ringkas)

> tutupbuku@0.1.0 demo
> node src/demo.js

=== 1. Freelancer invoice ===
Invoice link shared with client: https://tutupbuku.example/pay/inv_3152f39666f1
Public view before payment: {
  id: 'inv_3152f39666f1',
  payeeName: 'Sari (designer)',
  status: 'open',
  note: 'Amount and balances are private.'
}
Public view after payment:  {
  id: 'inv_3152f39666f1',
  payeeName: 'Sari (designer)',
  status: 'paid',
  note: 'Amount and balances are private.'
}
Sari shielded balance (private): 450 USDT
Selective-disclosure receipt: {

## video
105.066667,1216644
