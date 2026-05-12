const express = require('express');
const router = express.Router();
const submissions = require('../models/submissions');
const transactions = require('../models/transactions');

router.get('/', (req, res) => {
  try {
    const filters = {};
    if (req.query.status) filters.status = req.query.status;
    if (req.query.campaignId) filters.campaignId = req.query.campaignId;
    if (req.query.workerId) filters.workerId = req.query.workerId;
    const data = submissions.getAll(req.app.locals.db, filters);
    res.json({ data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:id', (req, res) => {
  try {
    const submission = submissions.getById(req.app.locals.db, req.params.id);
    if (!submission) return res.status(404).json({ error: 'Submission not found' });
    res.json({ data: submission });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', (req, res) => {
  try {
    const { assignmentId, workerId, campaignId, photoUrl, lat, lng, address, payoutAmount } = req.body;
    if (!assignmentId || !workerId || !campaignId) {
      return res.status(400).json({ error: 'assignmentId, workerId, and campaignId are required' });
    }
    if (!photoUrl || typeof photoUrl !== 'string') {
      return res.status(400).json({ error: 'photoUrl is required' });
    }
    const submission = submissions.create(req.app.locals.db, {
      assignmentId, workerId, campaignId, photoUrl,
      lat: lat ? parseFloat(lat) : null,
      lng: lng ? parseFloat(lng) : null,
      address, payoutAmount: payoutAmount ? parseFloat(payoutAmount) : null,
    });
    res.status(201).json({ data: submission });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.patch('/:id/approve', (req, res) => {
  try {
    const submission = submissions.getById(req.app.locals.db, req.params.id);
    if (!submission) return res.status(404).json({ error: 'Submission not found' });
    if (submission.status !== 'pending') {
      return res.status(400).json({ error: 'Only pending submissions can be approved' });
    }
    const updated = submissions.approve(req.app.locals.db, req.params.id);
    if (updated.payoutAmount) {
      transactions.create(req.app.locals.db, {
        type: 'payout',
        amount: updated.payoutAmount,
        workerId: updated.workerId,
        campaignId: updated.campaignId,
        status: 'pending',
      });
      const wallet = transactions.getWallet(req.app.locals.db);
      transactions.updateWallet(req.app.locals.db, { balance: wallet.balance - updated.payoutAmount });
    }
    res.json({ data: updated });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.patch('/:id/reject', (req, res) => {
  try {
    const submission = submissions.getById(req.app.locals.db, req.params.id);
    if (!submission) return res.status(404).json({ error: 'Submission not found' });
    const updated = submissions.reject(req.app.locals.db, req.params.id);
    res.json({ data: updated });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
