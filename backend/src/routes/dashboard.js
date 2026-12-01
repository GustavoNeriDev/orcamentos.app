const express = require('express');
const { dashboard } = require('../services');
const rota = require('../async');

const router = express.Router();
router.get('/', rota(async (req, res) => res.json(await dashboard())));

module.exports = router;
