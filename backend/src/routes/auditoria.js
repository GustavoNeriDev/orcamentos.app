const express = require("express");
const db = require("../db");

const router = express.Router();
router.get("/", (req, res) =>
  res.json(
    db.prepare("SELECT * FROM auditoria ORDER BY id DESC LIMIT 300").all(),
  ),
);

module.exports = router;
