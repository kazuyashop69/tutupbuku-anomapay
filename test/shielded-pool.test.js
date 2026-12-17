import { test } from "node:test";
import assert from "node:assert/strict";
import { ShieldedPool, InvoiceBook, runPayroll } from "../src/shielded-pool.js";

test("mint -> shielded transfer -> burn conserves pool total", () => {
  const pool = new ShieldedPool();
  pool.mint("a", 100, "0xA");
  pool.transfer("a", "b", 40);
  assert.equal(pool.balanceOf("a"), 60);
  assert.equal(pool.balanceOf("b"), 40);
  pool.burn("b", 40, "0xB");
  assert.equal(pool.publicView().poolTotal, 60);
});

test("public view hides internal ownership and transfers", () => {
  const pool = new ShieldedPool();
  pool.mint("a", 100, "0xA");
  pool.transfer("a", "b", 40, "secret memo");
  const pub = JSON.stringify(pool.publicView());
  assert.ok(!pub.includes("secret memo"));
  assert.ok(!pub.includes('"b"'));
});

test("invoice public view hides amount; receipt discloses selectively", () => {
  const pool = new ShieldedPool();
  const book = new InvoiceBook(pool, "s3cret");
  const inv = book.createInvoice({ payeeId: "sari", payeeName: "Sari", amount: 450, description: "Design" });
  assert.equal(book.publicInvoiceView(inv.id).amount, undefined);
  book.payInvoice(inv.id, { payerId: "client", payerPublicAddress: "0xC" });
  assert.equal(book.publicInvoiceView(inv.id).status, "paid");
  const receipt = book.issueReceipt(inv.id, { discloseTo: "auditor" });
  assert.equal(receipt.amount, 450);
  assert.ok(book.verifyReceipt(receipt));
  assert.ok(!book.verifyReceipt({ ...receipt, amount: 999 }));
});

test("payroll: each employee link shows only settled status publicly", () => {
  const pool = new ShieldedPool();
  const book = new InvoiceBook(pool, "s3cret");
  const out = runPayroll(book, {
    employerId: "studio", employerPublicAddress: "0xS",
    employees: [
      { id: "budi", name: "Budi", salary: 800, period: "2026-12" },
      { id: "rina", name: "Rina", salary: 950, period: "2026-12" },
    ],
  });
  assert.equal(out.length, 2);
  for (const p of out) {
    assert.equal(p.publicView.status, "paid");
    assert.equal(p.publicView.amount, undefined);
  }
  assert.equal(pool.balanceOf("rina"), 950);
});

test("rejects overdraft and double payment", () => {
  const pool = new ShieldedPool();
  assert.throws(() => pool.transfer("a", "b", 1));
  const book = new InvoiceBook(pool, "s3cret");
  const inv = book.createInvoice({ payeeId: "sari", payeeName: "Sari", amount: 10, description: "x" });
  book.payInvoice(inv.id, { payerId: "c", payerPublicAddress: "0xC" });
  assert.throws(() => book.payInvoice(inv.id, { payerId: "c", payerPublicAddress: "0xC" }));
});
