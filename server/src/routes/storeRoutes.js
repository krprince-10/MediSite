const express = require('express');
const STORE_INFO = require('../config/storeInfo');

const router = express.Router();

router.get('/', (_req, res) => {
  res.json(STORE_INFO);
});

module.exports = router;
