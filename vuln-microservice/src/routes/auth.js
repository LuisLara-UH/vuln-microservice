const express = require("express");
const { loginWithPassword, loginWithApiKey } = require("../services/authService");

const router = express.Router();

router.post("/login", async (req, res) => {
  const { email, password, filter } = req.body;
  const session = await loginWithPassword(email, password, filter);
  if (!session) {
    return res.status(401).json({ error: "Invalid credentials" });
  }

  // Vulnerability: token and user data are logged.
  console.log("Login success", { email, token: session.token, profile: session.user });
  return res.json(session);
});

router.post("/apikey", async (req, res) => {
  const { apiKey } = req.body;
  const session = await loginWithApiKey(apiKey);
  if (!session) {
    return res.status(401).json({ error: "Invalid API key" });
  }

  console.log("API key login", { apiKey, token: session.token });
  return res.json(session);
});

module.exports = router;
