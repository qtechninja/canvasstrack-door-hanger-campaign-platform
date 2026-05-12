function getAll(db, filters = {}) {
  let query = `
    SELECT s.*, w.name as workerName, c.name as campaignName, c.pricePerFlyer
    FROM submissions s
    JOIN workers w ON w.id = s.workerId
    JOIN campaigns c ON c.id = s.campaignId
    WHERE 1=1
  `;
  const params = [];
  if (filters.status) { query += ' AND s.status = ?'; params.push(filters.status); }
  if (filters.campaignId) { query += ' AND s.campaignId = ?'; params.push(filters.campaignId); }
  if (filters.workerId) { query += ' AND s.workerId = ?'; params.push(filters.workerId); }
  query += ' ORDER BY s.submittedAt DESC';
  return db.prepare(query).all(...params);
}

function getById(db, id) {
  return db.prepare(`
    SELECT s.*, w.name as workerName, c.name as campaignName
    FROM submissions s
    JOIN workers w ON w.id = s.workerId
    JOIN campaigns c ON c.id = s.campaignId
    WHERE s.id = ?
  `).get(id);
}

function getByAssignment(db, assignmentId) {
  return db.prepare(`
    SELECT s.*, w.name as workerName
    FROM submissions s
    JOIN workers w ON w.id = s.workerId
    WHERE s.assignmentId = ?
    ORDER BY s.submittedAt DESC
  `).all(assignmentId);
}

function create(db, { assignmentId, workerId, campaignId, photoUrl, lat, lng, address, payoutAmount }) {
  const stmt = db.prepare(`
    INSERT INTO submissions (assignmentId, workerId, campaignId, photoUrl, lat, lng, address, status, payoutAmount)
    VALUES (?, ?, ?, ?, ?, ?, ?, 'pending', ?)
  `);
  const result = stmt.run(assignmentId, workerId, campaignId, photoUrl, lat || null, lng || null, address || null, payoutAmount || null);
  return getById(db, result.lastInsertRowid);
}

function approve(db, id) {
  const sub = db.prepare('SELECT * FROM submissions WHERE id = ?').get(id);
  if (!sub) return null;
  db.prepare('UPDATE submissions SET status = ? WHERE id = ?').run('approved', id);
  if (sub.payoutAmount) {
    db.prepare('UPDATE workers SET pendingBalance = pendingBalance + ? WHERE id = ?').run(sub.payoutAmount, sub.workerId);
  }
  return getById(db, id);
}

function reject(db, id) {
  db.prepare('UPDATE submissions SET status = ? WHERE id = ?').run('rejected', id);
  return getById(db, id);
}

function getStats(db, campaignId) {
  return db.prepare(`
    SELECT
      COUNT(*) as total,
      SUM(CASE WHEN status = 'approved' THEN 1 ELSE 0 END) as approved,
      SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending,
      SUM(CASE WHEN status = 'rejected' THEN 1 ELSE 0 END) as rejected
    FROM submissions WHERE campaignId = ?
  `).get(campaignId);
}

module.exports = { getAll, getById, getByAssignment, create, approve, reject, getStats };
