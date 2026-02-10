const router = require("express").Router();
const pool = require("../config/db");
const { transfer } = require("../services/wallet.service");

router.post("/topup", async (req, res) => {
  const { userWalletId, amount } = req.body;
  const key = req.headers["idempotency-key"];

  const [treasury] = await pool.query("SELECT id FROM wallets WHERE owner_id='TREASURY'");

  const result = await transfer({
    fromWalletId: treasury[0].id,
    toWalletId: userWalletId,
    amount,
    type: "TOPUP",
    idempotencyKey: key
  });

  res.json(result);
});

router.get("/balance/:walletId", async (req, res) => {
  const [rows] = await pool.query("SELECT balance FROM wallets WHERE id = ?", [req.params.walletId]);
  res.json(rows[0]);
});

module.exports = router;