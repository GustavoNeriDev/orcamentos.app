const express = require('express');
const { todos } = require('../db');
const rota = require('../async');

const router = express.Router();
router.get('/', rota(async (req, res) => res.json(await todos('SELECT * FROM auditoria ORDER BY id DESC LIMIT 300'))));

module.exports = router;
