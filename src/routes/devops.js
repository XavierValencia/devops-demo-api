const express = require('express');
const router = express.Router();

// POST /DevOps - Main endpoint
router.post('/', (req, res) => {
  const { to } = req.body;

  if (!to) {
    return res.status(400).json({ error: 'Missing required field: to' });
  }

  res.json({
    message: `Hello ${to} your message will be send`
  });
});

// All other HTTP methods return ERROR
router.all('/', (req, res) => {
  res.status(405).send('ERROR');
});

module.exports = router;
