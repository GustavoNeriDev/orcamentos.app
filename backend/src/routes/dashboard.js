const express = require('express');
const { dashboard } = require('../services');

const router = express.Router();
router.get('/', (req, res) => res.json(dashboard()));

module.exports = router;
