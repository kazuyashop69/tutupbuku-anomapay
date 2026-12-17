// CLI demo: freelancer invoice + small-team payroll on the mock shielded pool.
import { ShieldedPool, InvoiceBook, runPayroll } from "./shielded-pool.js";

const pool = new ShieldedPool();
const book = new InvoiceBook(pool, "demo-receipt-secret-change-me");

console.log("=== 1. Freelancer invoice ===");
const inv = book.createInvoice({
  payeeId: "shielded:sari", payeeName: "Sari (designer)",
  amount: 450, description: "Landing page design, December",
});
console.log("Invoice link shared with client:", inv.link);
console.log("Public view before payment:", book.publicInvoiceView(inv.id));

book.payInvoice(inv.id, { payerId: "shielded:client-a", payerPublicAddress: "0xClientA...public" });
console.log("Public view after payment: ", book.publicInvoiceView(inv.id));
console.log("Sari shielded balance (private):", pool.balanceOf("shielded:sari"), "USDT");

const receipt = book.issueReceipt(inv.id, { discloseTo: "Tax office (DJP) annual filing" });
console.log("Selective-disclosure receipt:", receipt);
console.log("Receipt verifies:", book.verifyReceipt(receipt));

console.log("\n=== 2. Small-team payroll ===");
const payroll = runPayroll(book, {
  employerId: "shielded:studio", employerPublicAddress: "0xStudio...public",
  employees: [
    { id: "shielded:budi", name: "Budi", salary: 800, period: "2026-12" },
    { id: "shielded:rina", name: "Rina", salary: 950, period: "2026-12" },
    { id: "shielded:agus", name: "Agus", salary: 700, period: "2026-12" },
  ],
});
for (const p of payroll) console.log(p.employee, "->", p.link, "| outsiders see:", JSON.stringify(p.publicView));

console.log("\n=== 3. What the public sees (pool edge only) ===");
console.log(JSON.stringify(pool.publicView(), null, 2));
console.log("\nNote: mint/burn at the pool edge are public; who owns what inside is not.");
