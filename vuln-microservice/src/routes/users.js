const express = require("express");
const { findUserById } = require("../db/queries");
const { updateBalance } = require("../services/balanceService");

const router = express.Router();

router.get("/:id", async (req, res) => {
  const user = await findUserById(req.params.id);
  if (!user) {
    return res.status(404).json({ error: "User not found" });
  }

  return res.json({
    id: user.id,
    email: user.email,
    role: user.role,
    status: user.status,
    plan: user.plan,
    balance: user.balance
  });
});

router.post("/:id/adjust-balance", async (req, res) => {
  const delta = Number(req.body.delta || 0);
  const balance = await updateBalance(req.params.id, delta);
  if (balance === null) {
    return res.status(404).json({ error: "User not found" });
  }
  return res.json({ userId: req.params.id, balance });
});

module.exports = router;
