function getAll(db) {
  return db.prepare(`
    SELECT a.*, c.name as campaignName, w.name as workerName, w.email as workerEmail
    FROM assignments a
    JOIN campaigns c ON c.id = a.campaignId
    JOIN workers w ON w.id = a.workerId
    ORDER BY a.id DESC
  `).all();
}

function getById(db, id) {
  return db.prepare(`
    SELECT a.*, c.name as campaignName, w.name as workerName
    FROM assignments a
    JOIN campaigns c ON c.id = a.campaignId
    JOIN workers w ON w.id = a.workerId
    WHERE a.id = ?
  `).get(id);
}

function getByCampaign(db, campaignId) {
  return db.prepare(`
    SELECT a.*, w.name as workerName, w.email as workerEmail, w.phone as workerPhone, w.status as workerStatus
    FROM assignments a
    JOIN workers w ON w.id = a.workerId
    WHERE a.campaignId = ?
    ORDER BY a.id ASC
  `).all(campaignId);
}

function getByWorker(db, workerId) {
  return db.prepare(`
    SELECT a.*, c.name as campaignName, c.polygon, c.pricePerFlyer, c.instructions, c.status as campaignStatus
    FROM assignments a
    JOIN campaigns c ON c.id = a.campaignId
    WHERE a.workerId = ?
    ORDER BY a.id DESC
  `).all(workerId);
}

function getActiveByWorker(db, workerId) {
  return db.prepare(`
    SELECT a.*, c.name as campaignName, c.polygon, c.pricePerFlyer, c.instructions, c.estimatedHomes
    FROM assignments a
    JOIN campaigns c ON c.id = a.campaignId
    WHERE a.workerId = ? AND a.status IN ('accepted', 'in_progress')
    LIMIT 1
  `).get(workerId);
}

function create(db, { campaignId, workerId }) {
  const stmt = db.prepare(`
    INSERT INTO assignments (campaignId, workerId, status) VALUES (?, ?, 'pending')
  `);
  const result = stmt.run(campaignId, workerId);
  return getById(db, result.lastInsertRowid);
}

function updateStatus(db, id, status) {
  const now = new Date().toISOString();
  if (status === 'accepted' || status === 'in_progress') {
    db.prepare('UPDATE assignments SET status = ?, acceptedAt = ? WHERE id = ?').run(status, now, id);
  } else if (status === 'completed') {
    db.prepare('UPDATE assignments SET status = ?, completedAt = ? WHERE id = ?').run(status, now, id);
  } else {
    db.prepare('UPDATE assignments SET status = ? WHERE id = ?').run(status, id);
  }
  return getById(db, id);
}

module.exports = { getAll, getById, getByCampaign, getByWorker, getActiveByWorker, create, updateStatus };
