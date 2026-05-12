const express = require('express');
const router = express.Router();
const workers = require('../models/workers');
const transactions = require('../models/transactions');

router.post('/trigger', (req, res) => {
  try {
    const { workerId } = req.body;
    if (!workerId) return res.status(400).json({ error: 'workerId is required' });

    const worker = workers.getById(req.app.locals.db, workerId);
    if (!worker) return res.status(404).json({ error: 'Worker not found' });
    if (!worker.stripeAccountId) {
      return res.status(400).json({ error: 'Worker has no Stripe account connected' });
    }
    if (worker.pendingBalance <= 0) {
      return res.status(400).json({ error: 'Worker has no pending balance to pay out' });
    }

    const amount = worker.pendingBalance;
    const stripePaymentId = `po_demo_${Date.now()}`;

    const tx = transactions.create(req.app.locals.db, {
      type: 'payout',
      amount,
      workerId: worker.id,
      stripePaymentId,
      status: 'completed',
    });

    workers.update(req.app.locals.db, worker.id, {
      pendingBalance: 0,
      paidBalance: worker.paidBalance + amount,
    });

    const wallet = transactions.getWallet(req.app.locals.db);
    transactions.updateWallet(req.app.locals.db, { balance: wallet.balance - amount });

    res.json({ data: { transaction: tx, amount, worker: workers.getById(req.app.locals.db, worker.id) } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/trigger-all', (req, res) => {
  try {
    const allWorkers = workers.getAll(req.app.locals.db);
    const eligible = allWorkers.filter(w => w.pendingBalance > 0 && w.stripeAccountId);
    const results = [];

    for (const worker of eligible) {
      const amount = worker.pendingBalance;
      const stripePaymentId = `po_demo_${Date.now()}_${worker.id}`;
      const tx = transactions.create(req.app.locals.db, {
        type: 'payout', amount, workerId: worker.id, stripePaymentId, status: 'completed',
      });
      workers.update(req.app.locals.db, worker.id, {
        pendingBalance: 0, paidBalance: worker.paidBalance + amount,
      });
      results.push({ worker: worker.name, amount, transaction: tx });
    }

    const total = results.reduce((sum, r) => sum + r.amount, 0);
    if (total > 0) {
      const wallet = transactions.getWallet(req.app.locals.db);
      transactions.updateWallet(req.app.locals.db, { balance: wallet.balance - total });
    }

    res.json({ data: { payouts: results, totalPaid: total } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
