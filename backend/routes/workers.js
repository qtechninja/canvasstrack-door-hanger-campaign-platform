const express = require('express');
const router = express.Router();
const workers = require('../models/workers');
const assignments = require('../models/assignments');

router.get('/', (req, res) => {
  try {
    const data = workers.getAll(req.app.locals.db);
    res.json({ data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/locations', (req, res) => {
  try {
    const data = workers.getAllLocations(req.app.locals.db);
    res.json({ data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:id', (req, res) => {
  try {
    const worker = workers.getById(req.app.locals.db, req.params.id);
    if (!worker) return res.status(404).json({ error: 'Worker not found' });
    const workerAssignments = assignments.getByWorker(req.app.locals.db, req.params.id);
    const location = workers.getLocation(req.app.locals.db, req.params.id);
    res.json({ data: { ...worker, assignments: workerAssignments, location } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:id/assignment', (req, res) => {
  try {
    const worker = workers.getById(req.app.locals.db, req.params.id);
    if (!worker) return res.status(404).json({ error: 'Worker not found' });
    const assignment = assignments.getActiveByWorker(req.app.locals.db, req.params.id);
    res.json({ data: { worker, assignment: assignment || null } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', (req, res) => {
  try {
    const { name, email, phone, stripeAccountId } = req.body;
    if (!name || typeof name !== 'string' || !name.trim()) {
      return res.status(400).json({ error: 'name is required' });
    }
    if (!email || typeof email !== 'string' || !email.includes('@')) {
      return res.status(400).json({ error: 'valid email is required' });
    }
    const worker = workers.create(req.app.locals.db, { name: name.trim(), email: email.trim(), phone, stripeAccountId });
    res.status(201).json({ data: worker });
  } catch (err) {
    if (err.message.includes('UNIQUE')) {
      return res.status(400).json({ error: 'A worker with this email already exists' });
    }
    res.status(500).json({ error: err.message });
  }
});

router.get('/:id/location', (req, res) => {
  try {
    const location = workers.getLocation(req.app.locals.db, req.params.id);
    res.json({ data: location || null });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/:id/location', (req, res) => {
  try {
    const { lat, lng } = req.body;
    if (lat === undefined || lng === undefined || isNaN(lat) || isNaN(lng)) {
      return res.status(400).json({ error: 'lat and lng are required numbers' });
    }
    const worker = workers.getById(req.app.locals.db, req.params.id);
    if (!worker) return res.status(404).json({ error: 'Worker not found' });
    const location = workers.setLocation(req.app.locals.db, req.params.id, parseFloat(lat), parseFloat(lng));
    res.json({ data: location });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/:id', (req, res) => {
  try {
    const worker = workers.getById(req.app.locals.db, req.params.id);
    if (!worker) return res.status(404).json({ error: 'Worker not found' });
    const updated = workers.update(req.app.locals.db, req.params.id, req.body);
    res.json({ data: updated });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
