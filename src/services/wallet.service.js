const pool = require("../config/db");

async function transfer({ fromWalletId, toWalletId, amount, type, idempotencyKey }) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [existing] = await conn.query(
      "SELECT id FROM transactions WHERE idempotency_key = ?",
      [idempotencyKey]
    );
    if (existing.length) return { message: "Already processed" };

    const ids = [fromWalletId, toWalletId].sort((a,b)=>a-b);
    const [wallets] = await conn.query(
      "SELECT * FROM wallets WHERE id IN (?, ?) FOR UPDATE", ids
    );

    const fromWallet = wallets.find(w => w.id === fromWalletId);
    const toWallet = wallets.find(w => w.id === toWalletId);

    if (!fromWallet || fromWallet.balance < amount) {
      throw new Error("Insufficient balance");
    }

    await conn.query("UPDATE wallets SET balance = balance - ? WHERE id = ?", [amount, fromWalletId]);
    await conn.query("UPDATE wallets SET balance = balance + ? WHERE id = ?", [amount, toWalletId]);

    const [tx] = await conn.query(
      "INSERT INTO transactions (idempotency_key, type, status) VALUES (?, ?, 'SUCCESS')",
      [idempotencyKey, type]
    );

    await conn.query(
      "INSERT INTO ledger_entries (transaction_id, wallet_id, direction, amount, balance_after) VALUES (?, ?, 'DEBIT', ?, ?)",
      [tx.insertId, fromWalletId, amount, fromWallet.balance - amount]
    );

    await conn.query(
      "INSERT INTO ledger_entries (transaction_id, wallet_id, direction, amount, balance_after) VALUES (?, ?, 'CREDIT', ?, ?)",
      [tx.insertId, toWalletId, amount, toWallet.balance + amount]
    );

    await conn.commit();
    return { success: true };
  } catch (e) {
    await conn.rollback();
    throw e;
  } finally {
    conn.release();
  }
}

module.exports = { transfer };