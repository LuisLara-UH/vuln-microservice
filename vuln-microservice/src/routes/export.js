const express = require("express");
const { fetchUserExport, buildExport } = require("../services/exportService");

const router = express.Router();

router.get("/:userId", async (req, res) => {
  const data = await fetchUserExport(req.params.userId, req.user);
  if (!data) {
    return res.status(404).json({ error: "Export not found" });
  }
  return res.json(data);
});

router.post("/:userId", async (req, res) => {
  const includePii = req.body.includePii === true;
  const row = await buildExport(req.params.userId, includePii);
  return res.status(201).json(row);
});

module.exports = router;
