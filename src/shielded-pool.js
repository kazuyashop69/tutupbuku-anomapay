// TutupBuku — mock shielded pool (prototype simulation, no real funds).
// Models the AnomaPay flow documented at docs.anoma.net: mint (deposit ERC-20
// into the pool) -> shielded transfer (visible only to the parties) -> burn
// (withdraw to an EVM wallet). Pool total is public; ownership inside is not.
// This is a local simulation for the hackathon demo. No mainnet integration,
// no user funds, no cryptographic privacy claims.
import { createHash, createHmac, randomUUID } from "node:crypto";

const sha256 = (s) => createHash("sha256").update(s).digest("hex");

export class ShieldedPool {
  constructor({ asset = "USDT", chain = "BNB Smart Chain (simulated)" } = {}) {
    this.asset = asset;
    this.chain = chain;
    this.balances = new Map(); // shieldedId -> amount (private)
    this.totalMinted = 0;
    this.totalBurned = 0;
    this.edgeLog = []; // public: mint/burn at the pool boundary
    this.internalLog = []; // private: shielded transfers
  }

  // Public view: what an outside observer / block explorer sees.
  publicView() {
    return {
      asset: this.asset,
      chain: this.chain,
      poolTotal: this.totalMinted - this.totalBurned,
      edgeEvents: this.edgeLog.map((e) => ({ ...e })),
      note: "Internal ownership and shielded transfers are not visible here.",
    };
  }

  // Mint: deposit at the pool edge. Visible onchain in the real system.
  mint(shieldedId, amount, fromPublicAddress) {
    assertAmount(amount);
    this.balances.set(shieldedId, (this.balances.get(shieldedId) ?? 0) + amount);
    this.totalMinted += amount;
    const ev = { type: "mint", amount, from: fromPublicAddress, at: now(), tx: fakeTx() };
    this.edgeLog.push(ev);
    return ev;
  }

  // Shielded transfer: only payer and payee can see amount/parties.
  transfer(fromId, toId, amount, memo = "") {
    assertAmount(amount);
    const bal = this.balances.get(fromId) ?? 0;
    if (bal < amount) throw new Error("insufficient shielded balance");
    this.balances.set(fromId, bal - amount);
    this.balances.set(toId, (this.balances.get(toId) ?? 0) + amount);
    const ev = { type: "shielded-transfer", fromId, toId, amount, memo, at: now(), commitment: sha256(randomUUID()) };
    this.internalLog.push(ev);
    return ev;
  }

  // Burn: withdraw at the pool edge to a public EVM wallet. Visible onchain.
  burn(shieldedId, amount, toPublicAddress) {
    assertAmount(amount);
    const bal = this.balances.get(shieldedId) ?? 0;
    if (bal < amount) throw new Error("insufficient shielded balance");
    this.balances.set(shieldedId, bal - amount);
    this.totalBurned += amount;
    const ev = { type: "burn", amount, to: toPublicAddress, at: now(), tx: fakeTx() };
    this.edgeLog.push(ev);
    return ev;
  }

  balanceOf(shieldedId) {
    return this.balances.get(shieldedId) ?? 0;
  }
}

function assertAmount(a) {
  if (!Number.isFinite(a) || a <= 0) throw new Error("amount must be positive");
}
const now = () => new Date().toISOString();
const fakeTx = () => "0x" + sha256(randomUUID()).slice(0, 64);

// --- Invoices -------------------------------------------------------------
export class InvoiceBook {
  constructor(pool, receiptSecret) {
    this.pool = pool;
    this.secret = receiptSecret;
    this.invoices = new Map();
  }

  createInvoice({ payeeId, payeeName, amount, description, currency = "USDT" }) {
    assertAmount(amount);
    const id = "inv_" + sha256(randomUUID()).slice(0, 12);
    const inv = { id, payeeId, payeeName, amount, description, currency, status: "open", createdAt: now(), paidBy: null, paidAt: null };
    this.invoices.set(id, inv);
    return { ...inv, link: `https://tutupbuku.example/pay/${id}` };
  }

  // What anyone opening the link sees: settled or not. No amount, no balance.
  publicInvoiceView(id) {
    const inv = this.#get(id);
    return { id: inv.id, payeeName: inv.payeeName, status: inv.status, note: "Amount and balances are private." };
  }

  // Payer mints into the pool (edge, public) then shielded-transfers to payee.
  payInvoice(id, { payerId, payerPublicAddress }) {
    const inv = this.#get(id);
    if (inv.status !== "open") throw new Error("invoice not open");
    this.pool.mint(payerId, inv.amount, payerPublicAddress);
    this.pool.transfer(payerId, inv.payeeId, inv.amount, `invoice ${id}`);
    inv.status = "paid";
    inv.paidBy = payerId;
    inv.paidAt = now();
    return this.privateInvoiceView(id);
  }

  privateInvoiceView(id) {
    return { ...this.#get(id) };
  }

  // Selective-disclosure receipt: proves one payment to an auditor/tax office
  // without exposing the payee's other invoices or balance. HMAC-signed.
  issueReceipt(id, { discloseTo }) {
    const inv = this.#get(id);
    if (inv.status !== "paid") throw new Error("only paid invoices get receipts");
    const body = {
      invoiceId: inv.id, payeeName: inv.payeeName, amount: inv.amount,
      currency: inv.currency, description: inv.description,
      paidAt: inv.paidAt, discloseTo, issuedAt: now(),
    };
    const signature = createHmac("sha256", this.secret).update(JSON.stringify(body)).digest("hex");
    return { ...body, signature };
  }

  verifyReceipt(receipt) {
    const { signature, ...body } = receipt;
    const expected = createHmac("sha256", this.secret).update(JSON.stringify(body)).digest("hex");
    return signature === expected;
  }

  #get(id) {
    const inv = this.invoices.get(id);
    if (!inv) throw new Error("invoice not found");
    return inv;
  }
}

// --- Payroll --------------------------------------------------------------
// One salary list, many private links. Each employee sees only their own pay.
export function runPayroll(book, { employerId, employerPublicAddress, employees }) {
  return employees.map((e) => {
    const inv = book.createInvoice({
      payeeId: e.id, payeeName: e.name, amount: e.salary,
      description: `Salary ${e.period}`,
    });
    book.payInvoice(inv.id, { payerId: employerId, payerPublicAddress: employerPublicAddress });
    return { employee: e.name, invoiceId: inv.id, link: inv.link, publicView: book.publicInvoiceView(inv.id) };
  });
}
