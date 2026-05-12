const express = require('express');
const router = express.Router();
const transactions = require('../models/transactions');
const workers = require('../models/workers');

router.get('/balance', (req, res) => {
  try {
    const wallet = transactions.getWallet(req.app.locals.db);
    const allWorkers = workers.getAll(req.app.locals.db);
    const totalPending = allWorkers.reduce((sum, w) => sum + w.pendingBalance, 0);
    const totalPaid = allWorkers.reduce((sum, w) => sum + w.paidBalance, 0);
    res.json({ data: { ...wallet, totalPending, totalPaid } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.patch('/balance', (req, res) => {
  try {
    const { autoReload, autoReloadThreshold, autoReloadAmount } = req.body;
    const fields = {};
    if (autoReload !== undefined) fields.autoReload = autoReload ? 1 : 0;
    if (autoReloadThreshold !== undefined) fields.autoReloadThreshold = parseFloat(autoReloadThreshold);
    if (autoReloadAmount !== undefined) fields.autoReloadAmount = parseFloat(autoReloadAmount);
    const updated = transactions.updateWallet(req.app.locals.db, fields);
    res.json({ data: updated });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/transactions', (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 50;
    const data = transactions.getAll(req.app.locals.db, limit);
    res.json({ data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/deposit', (req, res) => {
  try {
    const { amount } = req.body;
    if (!amount || isNaN(amount) || amount <= 0) {
      return res.status(400).json({ error: 'amount must be a positive number' });
    }
    const wallet = transactions.getWallet(req.app.locals.db);
    const newBalance = wallet.balance + parseFloat(amount);
    transactions.updateWallet(req.app.locals.db, { balance: newBalance });
    const tx = transactions.create(req.app.locals.db, {
      type: 'deposit',
      amount: parseFloat(amount),
      stripePaymentId: `pi_demo_${Date.now()}`,
      status: 'completed',
    });
    res.status(201).json({ data: { transaction: tx, newBalance } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
