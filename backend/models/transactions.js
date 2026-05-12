function getAll(db, limit = 50) {
  return db.prepare(`
    SELECT t.*, w.name as workerName, c.name as campaignName
    FROM transactions t
    LEFT JOIN workers w ON w.id = t.workerId
    LEFT JOIN campaigns c ON c.id = t.campaignId
    ORDER BY t.createdAt DESC
    LIMIT ?
  `).all(limit);
}

function getById(db, id) {
  return db.prepare('SELECT * FROM transactions WHERE id = ?').get(id);
}

function create(db, { type, amount, workerId, campaignId, stripePaymentId, status }) {
  const stmt = db.prepare(`
    INSERT INTO transactions (type, amount, workerId, campaignId, stripePaymentId, status)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  const result = stmt.run(type, amount, workerId || null, campaignId || null, stripePaymentId || null, status || 'pending');
  return getById(db, result.lastInsertRowid);
}

function complete(db, id, stripePaymentId) {
  db.prepare('UPDATE transactions SET status = ?, stripePaymentId = ? WHERE id = ?').run('completed', stripePaymentId, id);
  return getById(db, id);
}

function getWallet(db) {
  return db.prepare('SELECT * FROM wallet WHERE id = 1').get();
}

function updateWallet(db, fields) {
  const allowed = ['balance', 'autoReload', 'autoReloadThreshold', 'autoReloadAmount'];
  const updates = [];
  const values = [];
  for (const key of allowed) {
    if (fields[key] !== undefined) {
      updates.push(`${key} = ?`);
      values.push(fields[key]);
    }
  }
  if (!updates.length) return getWallet(db);
  updates.push(`updatedAt = datetime('now')`);
  values.push(1);
  db.prepare(`UPDATE wallet SET ${updates.join(', ')} WHERE id = ?`).run(...values);
  return getWallet(db);
}

module.exports = { getAll, getById, create, complete, getWallet, updateWallet };
