const express = require('express');
const router = express.Router();
const campaigns = require('../models/campaigns');
const assignments = require('../models/assignments');
const submissions = require('../models/submissions');

router.get('/', (req, res) => {
  try {
    const data = campaigns.getAll(req.app.locals.db);
    res.json({ data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:id', (req, res) => {
  try {
    const campaign = campaigns.getById(req.app.locals.db, req.params.id);
    if (!campaign) return res.status(404).json({ error: 'Campaign not found' });
    const campaignAssignments = assignments.getByCampaign(req.app.locals.db, req.params.id);
    const stats = submissions.getStats(req.app.locals.db, req.params.id);
    res.json({ data: { ...campaign, assignments: campaignAssignments, stats } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', (req, res) => {
  try {
    const { name, polygon, pricePerFlyer, estimatedHomes, status, startDate, endDate, flyerUrl, instructions } = req.body;
    if (!name || typeof name !== 'string' || !name.trim()) {
      return res.status(400).json({ error: 'name is required' });
    }
    if (!pricePerFlyer || isNaN(pricePerFlyer) || pricePerFlyer <= 0) {
      return res.status(400).json({ error: 'pricePerFlyer must be a positive number' });
    }
    const campaign = campaigns.create(req.app.locals.db, {
      name: name.trim(), polygon: polygon || '[]', pricePerFlyer: parseFloat(pricePerFlyer),
      estimatedHomes: parseInt(estimatedHomes) || 0, status, startDate, endDate, flyerUrl, instructions,
    });
    res.status(201).json({ data: campaign });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.patch('/:id/status', (req, res) => {
  try {
    const { status } = req.body;
    const valid = ['draft', 'active', 'paused', 'completed'];
    if (!status || !valid.includes(status)) {
      return res.status(400).json({ error: `status must be one of: ${valid.join(', ')}` });
    }
    const campaign = campaigns.getById(req.app.locals.db, req.params.id);
    if (!campaign) return res.status(404).json({ error: 'Campaign not found' });
    const updated = campaigns.updateStatus(req.app.locals.db, req.params.id, status);
    res.json({ data: updated });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/:id', (req, res) => {
  try {
    const campaign = campaigns.getById(req.app.locals.db, req.params.id);
    if (!campaign) return res.status(404).json({ error: 'Campaign not found' });
    const updated = campaigns.update(req.app.locals.db, req.params.id, req.body);
    res.json({ data: updated });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:id', (req, res) => {
  try {
    const campaign = campaigns.getById(req.app.locals.db, req.params.id);
    if (!campaign) return res.status(404).json({ error: 'Campaign not found' });
    campaigns.remove(req.app.locals.db, req.params.id);
    res.json({ data: { deleted: true } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
